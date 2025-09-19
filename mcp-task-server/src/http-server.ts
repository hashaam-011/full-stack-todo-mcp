#!/usr/bin/env node

import express from 'express';
import cors from 'cors';
import { TaskServer } from './server.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

/**
 * HTTP wrapper for MCP Task Server
 * Allows Node.js backend to communicate with MCP server via HTTP
 */

const app = express();
const PORT = process.env.MCP_HTTP_PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize MCP server
let taskServer: TaskServer;

async function initializeMCPServer() {
  const server = new Server(
    {
      name: 'mcp-task-server-http',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  );

  taskServer = new TaskServer(server);
  await taskServer.initialize();
  
  console.log('MCP Task Server initialized for HTTP communication');
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// List available tools
app.get('/tools', async (req, res) => {
  try {
    const tools = await taskServer.listTools();
    res.json(tools);
  } catch (error) {
    console.error('Error listing tools:', error);
    res.status(500).json({ error: 'Failed to list tools' });
  }
});

// Call a tool
app.post('/tools/:toolName', async (req, res) => {
  try {
    const { toolName } = req.params;
    const { arguments: toolArgs } = req.body;

    const request = {
      method: 'tools/call' as const,
      params: {
        name: toolName,
        arguments: toolArgs || {}
      }
    };

    const result = await taskServer.callTool(request);
    res.json(result);
  } catch (error) {
    console.error('Error calling tool:', error);
    res.status(500).json({ error: 'Failed to call tool' });
  }
});

// List available resources
app.get('/resources', async (req, res) => {
  try {
    const resources = await taskServer.listResources();
    res.json(resources);
  } catch (error) {
    console.error('Error listing resources:', error);
    res.status(500).json({ error: 'Failed to list resources' });
  }
});

// Read a resource
app.get('/resources/:resourceUri', async (req, res) => {
  try {
    const { resourceUri } = req.params;
    
    const request = {
      method: 'resources/read' as const,
      params: {
        uri: decodeURIComponent(resourceUri)
      }
    };

    const result = await taskServer.readResource(request);
    res.json(result);
  } catch (error) {
    console.error('Error reading resource:', error);
    res.status(500).json({ error: 'Failed to read resource' });
  }
});

// AI-enhanced todo endpoints specifically for web app integration
app.post('/ai/breakdown-task', async (req, res) => {
  try {
    const { task, priority, estimatedHours } = req.body;
    
    const request = {
      method: 'tools/call' as const,
      params: {
        name: 'create_project_plan',
        arguments: {
          title: task,
          description: `Break down this task: ${task}`,
          priority: priority || 'medium',
          estimatedHours: estimatedHours || 2
        }
      }
    };

    const result = await taskServer.callTool(request);
    res.json(result);
  } catch (error) {
    console.error('Error breaking down task:', error);
    res.status(500).json({ error: 'Failed to break down task' });
  }
});

app.post('/ai/create-task', async (req, res) => {
  try {
    const { title, description, priority, estimatedHours, assignee } = req.body;
    
    const request = {
      method: 'tools/call' as const,
      params: {
        name: 'create_task',
        arguments: {
          title,
          description,
          priority: priority || 'medium',
          estimatedHours: estimatedHours || 1,
          assignee
        }
      }
    };

    const result = await taskServer.callTool(request);
    res.json(result);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

app.get('/ai/tasks', async (req, res) => {
  try {
    const request = {
      method: 'resources/read' as const,
      params: {
        uri: 'tasks://list'
      }
    };

    const result = await taskServer.readResource(request);
    res.json(result);
  } catch (error) {
    console.error('Error getting tasks:', error);
    res.status(500).json({ error: 'Failed to get tasks' });
  }
});

// Start the server
async function start() {
  try {
    await initializeMCPServer();
    
    app.listen(PORT, () => {
      console.log(`MCP HTTP Server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`Tools: http://localhost:${PORT}/tools`);
      console.log(`Resources: http://localhost:${PORT}/resources`);
    });
  } catch (error) {
    console.error('Failed to start MCP HTTP Server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down MCP HTTP Server...');
  process.exit(0);
});

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

start();