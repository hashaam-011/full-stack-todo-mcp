import api from './api';

export interface AITask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
  estimatedHours?: number;
  assignee?: string;
}

export interface AIBreakdown {
  success: boolean;
  original: {
    title: string;
    description?: string;
    priority?: string;
    estimatedHours?: number;
  };
  breakdown: any;
  timestamp: string;
}

export interface AISuggestions {
  success: boolean;
  suggestions: any;
  originalTodosCount: number;
  timestamp: string;
}

export interface AIProjectPlan {
  success: boolean;
  plan: any;
  originalTodosCount: number;
  timestamp: string;
}

export interface AIHealthCheck {
  success: boolean;
  mcp: {
    status: string;
    server: any;
    tools: any;
  };
  timestamp: string;
}

class AIService {
  // Check if AI features are available
  async checkHealth(): Promise<AIHealthCheck> {
    try {
      const response = await api.get('/ai/health');
      return response.data;
    } catch (error) {
      throw new Error('Failed to check AI service health');
    }
  }

  // Get AI-powered breakdown of a todo
  async breakdownTodo(todo: {
    title: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    estimatedHours?: number;
  }): Promise<AIBreakdown> {
    try {
      const response = await api.post('/ai/breakdown-todo', todo);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error('Failed to get AI breakdown');
    }
  }

  // Create an AI-enhanced task
  async createAITask(task: {
    title: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    estimatedHours?: number;
    assignee?: string;
  }): Promise<{ success: boolean; task: AITask }> {
    try {
      const response = await api.post('/ai/create-ai-task', task);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error('Failed to create AI task');
    }
  }

  // Get AI suggestions for existing todos
  async getSuggestions(todos: any[], projectTitle?: string): Promise<AISuggestions> {
    try {
      const response = await api.post('/ai/suggest-improvements', {
        todos,
        projectTitle
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error('Failed to get AI suggestions');
    }
  }

  // Create a comprehensive project plan
  async createProjectPlan(todos: any[], projectTitle: string): Promise<AIProjectPlan> {
    try {
      const response = await api.post('/ai/create-project-plan', {
        todos,
        projectTitle
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error('Failed to create project plan');
    }
  }

  // Get all AI tasks
  async getAITasks(): Promise<{ success: boolean; tasks: AITask[]; count: number }> {
    try {
      const response = await api.get('/ai/ai-tasks');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error('Failed to get AI tasks');
    }
  }

  // Call a specific AI tool (advanced feature)
  async callTool(toolName: string, args: Record<string, any> = {}): Promise<any> {
    try {
      const response = await api.post('/ai/call-tool', {
        toolName,
        arguments: args
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.fallback) {
        throw new Error('AI features are currently unavailable');
      }
      throw new Error(`Failed to call tool: ${toolName}`);
    }
  }
}

export const aiService = new AIService();
export default AIService;