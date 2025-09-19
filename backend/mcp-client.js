// MCP Client for connecting to MCP Task Server from Node.js backend
const axios = require('axios');

class MCPClient {
  constructor(config) {
    this.baseURL = config.baseURL;
    this.axios = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async healthCheck() {
    try {
      const response = await this.axios.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`MCP Server health check failed: ${error}`);
    }
  }

  async getAvailableTools() {
    try {
      const response = await this.axios.get('/tools');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get available tools: ${error}`);
    }
  }

  async createTask(task) {
    try {
      const response = await this.axios.post('/ai/create-task', task);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to create task: ${error}`);
    }
  }

  async breakdownTask(task) {
    try {
      const response = await this.axios.post('/ai/breakdown-task', task);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to breakdown task: ${error}`);
    }
  }

  async getTasks() {
    try {
      const response = await this.axios.get('/ai/tasks');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get tasks: ${error}`);
    }
  }

  async callTool(toolName, args) {
    try {
      const response = await this.axios.post(`/tools/${toolName}`, {
        arguments: args
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to call tool ${toolName}: ${error}`);
    }
  }

  async getResource(resourceUri) {
    try {
      const encodedUri = encodeURIComponent(resourceUri);
      const response = await this.axios.get(`/resources/${encodedUri}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get resource ${resourceUri}: ${error}`);
    }
  }

  // Convenience method to check if MCP server is available
  async isAvailable() {
    try {
      await this.healthCheck();
      return true;
    } catch (error) {
      return false;
    }
  }

  // Method to get AI-enhanced todo suggestions based on existing todos
  async getAITodoSuggestions(existingTodos) {
    try {
      const response = await this.callTool('analyze_project', {
        context: `Existing todos: ${JSON.stringify(existingTodos)}`,
        goal: 'Suggest optimizations and additional tasks'
      });
      return response;
    } catch (error) {
      throw new Error(`Failed to get AI suggestions: ${error}`);
    }
  }

  // Method to create a project plan from a list of todos
  async createProjectPlan(todos, projectTitle) {
    try {
      const response = await this.callTool('create_project_plan', {
        title: projectTitle,
        description: `Create a comprehensive plan based on these todos: ${JSON.stringify(todos)}`,
        priority: 'medium'
      });
      return response;
    } catch (error) {
      throw new Error(`Failed to create project plan: ${error}`);
    }
  }
}

// Export a singleton instance with default configuration
const mcpClient = new MCPClient({
  baseURL: process.env.MCP_SERVER_URL || 'http://localhost:3002',
  timeout: parseInt(process.env.MCP_TIMEOUT || '10000')
});

module.exports = { MCPClient, mcpClient };