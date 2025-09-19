#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { 
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { TaskServer } from './server.js';

/**
 * MCP Task Management Server
 * 
 * Provides tools for:
 * - Task creation and management
 * - Project planning and breakdown
 * - Task execution and monitoring
 * - Resource management
 */

async function main() {
  // Create the main server instance
  const server = new Server(
    {
      name: 'mcp-task-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  );

  // Initialize our task server with all the tools and resources
  const taskServer = new TaskServer(server);
  await taskServer.initialize();

  // Set up request handlers
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return taskServer.listTools();
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    return taskServer.callTool(request);
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return taskServer.listResources();
  });

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    return taskServer.readResource(request);
  });

  // Start the server
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('MCP Task Server started successfully');
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down MCP Task Server...');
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

// Start the server
main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});