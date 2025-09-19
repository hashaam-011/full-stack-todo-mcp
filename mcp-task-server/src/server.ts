import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { 
  CallToolRequest,
  CallToolResult,
  Tool,
  ListToolsResult,
  ListResourcesResult,
  ReadResourceRequest,
  ReadResourceResult,
  Resource,
  TextContent,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';

/**
 * Task and Plan interfaces
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
  assignee?: string;
  tags: string[];
  dependencies: string[];
  estimatedHours?: number;
  actualHours?: number;
  planId?: string;
}

export interface Plan {
  id: string;
  title: string;
  description: string;
  tasks: string[];
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  goalDescription: string;
  successCriteria: string[];
}

export interface ExecutionResult {
  taskId: string;
  success: boolean;
  output: string;
  error?: string;
  executedAt: string;
  duration?: number;
}

/**
 * Main Task Server implementation
 */
export class TaskServer {
  private server: Server;
  private tasks: Map<string, Task> = new Map();
  private plans: Map<string, Plan> = new Map();
  private executionResults: Map<string, ExecutionResult[]> = new Map();

  constructor(server: Server) {
    this.server = server;
  }

  async initialize(): Promise<void> {
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Create a sample plan
    const samplePlan: Plan = {
      id: 'plan-1',
      title: 'Setup Development Environment',
      description: 'Complete setup of development environment for new project',
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active',
      goalDescription: 'Have a fully functional development environment',
      successCriteria: [
        'All required tools installed',
        'Project repository cloned',
        'Dependencies installed',
        'Tests passing'
      ]
    };

    // Create sample tasks
    const sampleTasks: Task[] = [
      {
        id: 'task-1',
        title: 'Install Node.js and npm',
        description: 'Download and install the latest LTS version of Node.js',
        status: 'completed',
        priority: 'high',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: ['setup', 'nodejs'],
        dependencies: [],
        estimatedHours: 0.5,
        planId: 'plan-1'
      },
      {
        id: 'task-2',
        title: 'Clone project repository',
        description: 'Clone the main project repository from GitHub',
        status: 'in-progress',
        priority: 'high',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: ['setup', 'git'],
        dependencies: ['task-1'],
        estimatedHours: 0.25,
        planId: 'plan-1'
      }
    ];

    // Store the data
    this.plans.set(samplePlan.id, samplePlan);
    sampleTasks.forEach(task => {
      this.tasks.set(task.id, task);
      samplePlan.tasks.push(task.id);
    });
  }

  /**
   * List all available tools
   */
  listTools(): ListToolsResult {
    return {
      tools: [
        // Task Management Tools
        {
          name: 'create-task',
          description: 'Create a new task with specified details',
          inputSchema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Task title' },
              description: { type: 'string', description: 'Detailed task description' },
              priority: { 
                type: 'string', 
                enum: ['low', 'medium', 'high', 'urgent'],
                description: 'Task priority level'
              },
              dueDate: { type: 'string', description: 'Due date (ISO format)' },
              assignee: { type: 'string', description: 'Person assigned to the task' },
              tags: { 
                type: 'array', 
                items: { type: 'string' },
                description: 'Tags for categorization'
              },
              estimatedHours: { type: 'number', description: 'Estimated hours to complete' },
              planId: { type: 'string', description: 'ID of the plan this task belongs to' }
            },
            required: ['title', 'description', 'priority']
          }
        },
        {
          name: 'list-tasks',
          description: 'List tasks with optional filtering',
          inputSchema: {
            type: 'object',
            properties: {
              status: { 
                type: 'string', 
                enum: ['pending', 'in-progress', 'completed', 'blocked'],
                description: 'Filter by task status'
              },
              priority: { 
                type: 'string', 
                enum: ['low', 'medium', 'high', 'urgent'],
                description: 'Filter by priority level'
              },
              planId: { type: 'string', description: 'Filter by plan ID' },
              assignee: { type: 'string', description: 'Filter by assignee' },
              tag: { type: 'string', description: 'Filter by tag' }
            }
          }
        },
        {
          name: 'update-task',
          description: 'Update an existing task',
          inputSchema: {
            type: 'object',
            properties: {
              taskId: { type: 'string', description: 'ID of the task to update' },
              title: { type: 'string', description: 'New task title' },
              description: { type: 'string', description: 'New task description' },
              status: { 
                type: 'string', 
                enum: ['pending', 'in-progress', 'completed', 'blocked'],
                description: 'New task status'
              },
              priority: { 
                type: 'string', 
                enum: ['low', 'medium', 'high', 'urgent'],
                description: 'New priority level'
              },
              assignee: { type: 'string', description: 'New assignee' },
              actualHours: { type: 'number', description: 'Actual hours spent on task' }
            },
            required: ['taskId']
          }
        },
        {
          name: 'delete-task',
          description: 'Delete a task',
          inputSchema: {
            type: 'object',
            properties: {
              taskId: { type: 'string', description: 'ID of the task to delete' }
            },
            required: ['taskId']
          }
        },

        // Planning Tools
        {
          name: 'create-plan',
          description: 'Create a new project plan',
          inputSchema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Plan title' },
              description: { type: 'string', description: 'Plan description' },
              goalDescription: { type: 'string', description: 'What this plan aims to achieve' },
              successCriteria: { 
                type: 'array', 
                items: { type: 'string' },
                description: 'List of criteria for plan success'
              }
            },
            required: ['title', 'description', 'goalDescription']
          }
        },
        {
          name: 'list-plans',
          description: 'List all plans with optional filtering',
          inputSchema: {
            type: 'object',
            properties: {
              status: { 
                type: 'string', 
                enum: ['draft', 'active', 'completed', 'cancelled'],
                description: 'Filter by plan status'
              }
            }
          }
        },
        {
          name: 'break-down-task',
          description: 'Break down a complex task into smaller subtasks',
          inputSchema: {
            type: 'object',
            properties: {
              taskDescription: { type: 'string', description: 'Description of the complex task' },
              planId: { type: 'string', description: 'Plan to add the subtasks to' },
              maxSubtasks: { type: 'number', description: 'Maximum number of subtasks to create (default: 5)' }
            },
            required: ['taskDescription']
          }
        },

        // Execution Tools
        {
          name: 'execute-task',
          description: 'Execute a task (simulation for demonstration)',
          inputSchema: {
            type: 'object',
            properties: {
              taskId: { type: 'string', description: 'ID of the task to execute' },
              command: { type: 'string', description: 'Command or action to execute' }
            },
            required: ['taskId']
          }
        },
        {
          name: 'get-execution-history',
          description: 'Get execution history for a task',
          inputSchema: {
            type: 'object',
            properties: {
              taskId: { type: 'string', description: 'ID of the task' }
            },
            required: ['taskId']
          }
        }
      ]
    };
  }

  /**
   * Handle tool calls
   */
  async callTool(request: CallToolRequest): Promise<CallToolResult> {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case 'create-task':
          return await this.createTask(args);
        case 'list-tasks':
          return await this.listTasks(args);
        case 'update-task':
          return await this.updateTask(args);
        case 'delete-task':
          return await this.deleteTask(args);
        case 'create-plan':
          return await this.createPlan(args);
        case 'list-plans':
          return await this.listPlans(args);
        case 'break-down-task':
          return await this.breakDownTask(args);
        case 'execute-task':
          return await this.executeTask(args);
        case 'get-execution-history':
          return await this.getExecutionHistory(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error executing tool ${name}: ${error instanceof Error ? error.message : String(error)}`
          }
        ],
        isError: true
      };
    }
  }

  /**
   * Tool implementations
   */
  private async createTask(args: any): Promise<CallToolResult> {
    const task: Task = {
      id: uuidv4(),
      title: args.title,
      description: args.description,
      status: 'pending',
      priority: args.priority || 'medium',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dueDate: args.dueDate,
      assignee: args.assignee,
      tags: args.tags || [],
      dependencies: args.dependencies || [],
      estimatedHours: args.estimatedHours,
      planId: args.planId
    };

    this.tasks.set(task.id, task);

    // Add task to plan if specified
    if (args.planId && this.plans.has(args.planId)) {
      const plan = this.plans.get(args.planId)!;
      plan.tasks.push(task.id);
      plan.updatedAt = new Date().toISOString();
    }

    return {
      content: [
        {
          type: 'text',
          text: `Task created successfully!\n\nID: ${task.id}\nTitle: ${task.title}\nStatus: ${task.status}\nPriority: ${task.priority}\nCreated: ${format(new Date(task.createdAt), 'PPP')}`
        }
      ]
    };
  }

  private async listTasks(args: any): Promise<CallToolResult> {
    let tasks = Array.from(this.tasks.values());

    // Apply filters
    if (args.status) {
      tasks = tasks.filter(task => task.status === args.status);
    }
    if (args.priority) {
      tasks = tasks.filter(task => task.priority === args.priority);
    }
    if (args.planId) {
      tasks = tasks.filter(task => task.planId === args.planId);
    }
    if (args.assignee) {
      tasks = tasks.filter(task => task.assignee === args.assignee);
    }
    if (args.tag) {
      tasks = tasks.filter(task => task.tags.includes(args.tag));
    }

    const taskList = tasks.map(task => 
      `📋 **${task.title}** (${task.id})\n` +
      `   Status: ${task.status} | Priority: ${task.priority}\n` +
      `   Created: ${format(new Date(task.createdAt), 'PPP')}\n` +
      `   Description: ${task.description}\n` +
      `   Tags: ${task.tags.join(', ') || 'None'}\n`
    ).join('\n');

    return {
      content: [
        {
          type: 'text',
          text: `Found ${tasks.length} task(s):\n\n${taskList || 'No tasks found.'}`
        }
      ]
    };
  }

  private async updateTask(args: any): Promise<CallToolResult> {
    const task = this.tasks.get(args.taskId);
    if (!task) {
      throw new Error(`Task with ID ${args.taskId} not found`);
    }

    // Update fields
    if (args.title) task.title = args.title;
    if (args.description) task.description = args.description;
    if (args.status) task.status = args.status;
    if (args.priority) task.priority = args.priority;
    if (args.assignee !== undefined) task.assignee = args.assignee;
    if (args.actualHours !== undefined) task.actualHours = args.actualHours;
    
    task.updatedAt = new Date().toISOString();

    return {
      content: [
        {
          type: 'text',
          text: `Task updated successfully!\n\nID: ${task.id}\nTitle: ${task.title}\nStatus: ${task.status}\nUpdated: ${format(new Date(task.updatedAt), 'PPP')}`
        }
      ]
    };
  }

  private async deleteTask(args: any): Promise<CallToolResult> {
    const task = this.tasks.get(args.taskId);
    if (!task) {
      throw new Error(`Task with ID ${args.taskId} not found`);
    }

    this.tasks.delete(args.taskId);

    // Remove from plan if it was part of one
    if (task.planId && this.plans.has(task.planId)) {
      const plan = this.plans.get(task.planId)!;
      plan.tasks = plan.tasks.filter(id => id !== args.taskId);
      plan.updatedAt = new Date().toISOString();
    }

    return {
      content: [
        {
          type: 'text',
          text: `Task "${task.title}" (${args.taskId}) deleted successfully.`
        }
      ]
    };
  }

  private async createPlan(args: any): Promise<CallToolResult> {
    const plan: Plan = {
      id: uuidv4(),
      title: args.title,
      description: args.description,
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft',
      goalDescription: args.goalDescription,
      successCriteria: args.successCriteria || []
    };

    this.plans.set(plan.id, plan);

    return {
      content: [
        {
          type: 'text',
          text: `Plan created successfully!\n\nID: ${plan.id}\nTitle: ${plan.title}\nGoal: ${plan.goalDescription}\nStatus: ${plan.status}\nCreated: ${format(new Date(plan.createdAt), 'PPP')}`
        }
      ]
    };
  }

  private async listPlans(args: any): Promise<CallToolResult> {
    let plans = Array.from(this.plans.values());

    if (args.status) {
      plans = plans.filter(plan => plan.status === args.status);
    }

    const planList = plans.map(plan => 
      `📋 **${plan.title}** (${plan.id})\n` +
      `   Status: ${plan.status} | Tasks: ${plan.tasks.length}\n` +
      `   Goal: ${plan.goalDescription}\n` +
      `   Created: ${format(new Date(plan.createdAt), 'PPP')}\n` +
      `   Description: ${plan.description}\n`
    ).join('\n');

    return {
      content: [
        {
          type: 'text',
          text: `Found ${plans.length} plan(s):\n\n${planList || 'No plans found.'}`
        }
      ]
    };
  }

  private async breakDownTask(args: any): Promise<CallToolResult> {
    const maxSubtasks = args.maxSubtasks || 5;
    const taskDescription = args.taskDescription;
    
    // Simple task breakdown logic (in a real implementation, you might use AI for this)
    const subtasks = [
      { title: 'Research and Planning', description: `Research requirements for: ${taskDescription}` },
      { title: 'Setup and Preparation', description: `Prepare environment and tools for: ${taskDescription}` },
      { title: 'Implementation', description: `Implement core functionality for: ${taskDescription}` },
      { title: 'Testing', description: `Test and validate: ${taskDescription}` },
      { title: 'Documentation', description: `Document the completed work: ${taskDescription}` }
    ].slice(0, maxSubtasks);

    const createdTasks: Task[] = [];
    
    for (const subtask of subtasks) {
      const task: Task = {
        id: uuidv4(),
        title: subtask.title,
        description: subtask.description,
        status: 'pending',
        priority: 'medium',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: ['subtask'],
        dependencies: [],
        planId: args.planId
      };
      
      this.tasks.set(task.id, task);
      createdTasks.push(task);
      
      // Add to plan if specified
      if (args.planId && this.plans.has(args.planId)) {
        const plan = this.plans.get(args.planId)!;
        plan.tasks.push(task.id);
        plan.updatedAt = new Date().toISOString();
      }
    }

    const taskList = createdTasks.map(task => 
      `- ${task.title} (${task.id}): ${task.description}`
    ).join('\n');

    return {
      content: [
        {
          type: 'text',
          text: `Task broken down successfully!\n\nOriginal task: "${taskDescription}"\n\nCreated ${createdTasks.length} subtasks:\n${taskList}`
        }
      ]
    };
  }

  private async executeTask(args: any): Promise<CallToolResult> {
    const task = this.tasks.get(args.taskId);
    if (!task) {
      throw new Error(`Task with ID ${args.taskId} not found`);
    }

    const startTime = Date.now();
    
    // Simulate task execution
    const executionResult: ExecutionResult = {
      taskId: args.taskId,
      success: true,
      output: `Task "${task.title}" executed successfully`,
      executedAt: new Date().toISOString(),
      duration: Math.random() * 1000 + 500 // Random duration between 500-1500ms
    };

    // Store execution result
    if (!this.executionResults.has(args.taskId)) {
      this.executionResults.set(args.taskId, []);
    }
    this.executionResults.get(args.taskId)!.push(executionResult);

    // Update task status
    task.status = 'completed';
    task.updatedAt = new Date().toISOString();

    return {
      content: [
        {
          type: 'text',
          text: `Task executed successfully!\n\nTask: ${task.title}\nExecution time: ${executionResult.duration?.toFixed(0)}ms\nOutput: ${executionResult.output}\nCompleted at: ${format(new Date(executionResult.executedAt), 'PPP')}`
        }
      ]
    };
  }

  private async getExecutionHistory(args: any): Promise<CallToolResult> {
    const executions = this.executionResults.get(args.taskId) || [];
    
    if (executions.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No execution history found for task ${args.taskId}`
          }
        ]
      };
    }

    const historyList = executions.map((exec, index) => 
      `${index + 1}. Executed at: ${format(new Date(exec.executedAt), 'PPP')}\n` +
      `   Success: ${exec.success}\n` +
      `   Duration: ${exec.duration?.toFixed(0)}ms\n` +
      `   Output: ${exec.output}\n` +
      (exec.error ? `   Error: ${exec.error}\n` : '')
    ).join('\n');

    return {
      content: [
        {
          type: 'text',
          text: `Execution history for task ${args.taskId}:\n\n${historyList}`
        }
      ]
    };
  }

  /**
   * Resource management
   */
  listResources(): ListResourcesResult {
    const resources: Resource[] = [
      {
        uri: 'tasks://all',
        mimeType: 'application/json',
        name: 'All Tasks',
        description: 'Complete list of all tasks in JSON format'
      },
      {
        uri: 'plans://all',
        mimeType: 'application/json',
        name: 'All Plans',
        description: 'Complete list of all plans in JSON format'
      },
      {
        uri: 'summary://dashboard',
        mimeType: 'text/plain',
        name: 'Dashboard Summary',
        description: 'Summary dashboard with task and plan statistics'
      }
    ];

    return { resources };
  }

  async readResource(request: ReadResourceRequest): Promise<ReadResourceResult> {
    const { uri } = request.params;

    switch (uri) {
      case 'tasks://all':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(Array.from(this.tasks.values()), null, 2)
            }
          ]
        };

      case 'plans://all':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(Array.from(this.plans.values()), null, 2)
            }
          ]
        };

      case 'summary://dashboard':
        const taskStats = {
          total: this.tasks.size,
          pending: Array.from(this.tasks.values()).filter(t => t.status === 'pending').length,
          inProgress: Array.from(this.tasks.values()).filter(t => t.status === 'in-progress').length,
          completed: Array.from(this.tasks.values()).filter(t => t.status === 'completed').length,
          blocked: Array.from(this.tasks.values()).filter(t => t.status === 'blocked').length
        };

        const planStats = {
          total: this.plans.size,
          draft: Array.from(this.plans.values()).filter(p => p.status === 'draft').length,
          active: Array.from(this.plans.values()).filter(p => p.status === 'active').length,
          completed: Array.from(this.plans.values()).filter(p => p.status === 'completed').length,
          cancelled: Array.from(this.plans.values()).filter(p => p.status === 'cancelled').length
        };

        const summary = `
📊 TASK & PLAN DASHBOARD
========================

📋 TASK STATISTICS:
- Total Tasks: ${taskStats.total}
- Pending: ${taskStats.pending}
- In Progress: ${taskStats.inProgress}
- Completed: ${taskStats.completed}
- Blocked: ${taskStats.blocked}

📈 PLAN STATISTICS:
- Total Plans: ${planStats.total}
- Draft: ${planStats.draft}
- Active: ${planStats.active}
- Completed: ${planStats.completed}
- Cancelled: ${planStats.cancelled}

📅 Last Updated: ${format(new Date(), 'PPP')}
        `;

        return {
          contents: [
            {
              uri,
              mimeType: 'text/plain',
              text: summary
            }
          ]
        };

      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  }
}