# MCP Task Management Server

A comprehensive Model Context Protocol (MCP) server for task management, project planning, and execution tracking.

## Features

### 🎯 **Task Management**
- ✅ Create, update, and delete tasks
- ✅ Task status tracking (pending, in-progress, completed, blocked)
- ✅ Priority levels (low, medium, high, urgent)
- ✅ Due dates and time estimation
- ✅ Task dependencies and tags
- ✅ Assignee management

### 📋 **Project Planning**
- ✅ Create and manage project plans
- ✅ Goal setting with success criteria
- ✅ Automatic task breakdown from complex descriptions
- ✅ Plan status tracking
- ✅ Task-to-plan associations

### ⚡ **Execution & Monitoring**
- ✅ Task execution simulation
- ✅ Execution history tracking
- ✅ Performance metrics
- ✅ Real-time dashboard summaries

## Available Tools

### Task Management Tools
- **`create-task`** - Create new tasks with full metadata
- **`list-tasks`** - List and filter tasks by various criteria
- **`update-task`** - Modify existing task properties
- **`delete-task`** - Remove tasks from the system

### Planning Tools
- **`create-plan`** - Create new project plans
- **`list-plans`** - List and filter project plans
- **`break-down-task`** - Automatically break complex tasks into subtasks

### Execution Tools
- **`execute-task`** - Execute/simulate task completion
- **`get-execution-history`** - View execution history for tasks

## Available Resources

- **`tasks://all`** - JSON export of all tasks
- **`plans://all`** - JSON export of all plans  
- **`summary://dashboard`** - Dashboard with statistics and summaries

## Installation

1. **Install dependencies:**
   ```bash
   cd mcp-task-server
   npm install
   ```

2. **Build the server:**
   ```bash
   npm run build
   ```

3. **Run the server:**
   ```bash
   npm start
   ```

## Development

For development with auto-reload:
```bash
npm run dev
```

## Integration with Claude Desktop

Add this server to your Claude Desktop configuration:

```json
{
  "mcpServers": {
    "task-server": {
      "command": "node",
      "args": ["path/to/mcp-task-server/build/index.js"]
    }
  }
}
```

## Example Usage

### Creating a Task
```javascript
// Create a high-priority task
await callTool('create-task', {
  title: 'Implement user authentication',
  description: 'Add JWT-based authentication to the API',
  priority: 'high',
  estimatedHours: 8,
  tags: ['backend', 'security']
});
```

### Creating a Plan
```javascript
// Create a project plan
await callTool('create-plan', {
  title: 'Website Redesign Project',
  description: 'Complete redesign of company website',
  goalDescription: 'Modern, responsive website with improved UX',
  successCriteria: [
    'Mobile-friendly design',
    'Faster loading times',
    'Improved SEO scores'
  ]
});
```

### Breaking Down Complex Tasks
```javascript
// Break down a complex task into manageable pieces
await callTool('break-down-task', {
  taskDescription: 'Build a complete e-commerce platform',
  maxSubtasks: 6
});
```

## Data Structure

### Task Structure
```typescript
interface Task {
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
```

### Plan Structure
```typescript
interface Plan {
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
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open an issue on the GitHub repository.