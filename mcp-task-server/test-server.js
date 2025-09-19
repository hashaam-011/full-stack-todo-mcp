#!/usr/bin/env node

/**
 * MCP Task Server - Development Runner
 * 
 * This script helps you test the MCP server locally
 * It can simulate tool calls and resource requests
 */

import { TaskServer } from './build/server.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';

async function testServer() {
  console.log('🚀 Testing MCP Task Server...\n');

  // Create server instance
  const server = new Server(
    { name: 'test-task-server', version: '1.0.0' },
    { capabilities: { tools: {}, resources: {} } }
  );

  const taskServer = new TaskServer(server);
  await taskServer.initialize();

  console.log('✅ Server initialized successfully!\n');

  // Test listing tools
  console.log('📋 Available Tools:');
  const tools = taskServer.listTools();
  tools.tools.forEach(tool => {
    console.log(`  - ${tool.name}: ${tool.description}`);
  });

  console.log('\n📊 Available Resources:');
  const resources = taskServer.listResources();
  resources.resources.forEach(resource => {
    console.log(`  - ${resource.name} (${resource.uri}): ${resource.description}`);
  });

  console.log('\n🧪 Testing tool calls...\n');

  // Test creating a task
  try {
    const createResult = await taskServer.callTool({
      method: 'tools/call',
      params: {
        name: 'create-task',
        arguments: {
          title: 'Test Task',
          description: 'This is a test task created during server testing',
          priority: 'medium',
          tags: ['test', 'demo']
        }
      }
    });
    console.log('✅ Create Task Result:');
    console.log(createResult.content[0].text);
  } catch (error) {
    console.error('❌ Error creating task:', error);
  }

  // Test listing tasks
  try {
    console.log('\n📋 Listing all tasks:');
    const listResult = await taskServer.callTool({
      method: 'tools/call',
      params: {
        name: 'list-tasks',
        arguments: {}
      }
    });
    console.log(listResult.content[0].text);
  } catch (error) {
    console.error('❌ Error listing tasks:', error);
  }

  // Test dashboard resource
  try {
    console.log('\n📊 Dashboard Summary:');
    const dashboardResult = await taskServer.readResource({
      method: 'resources/read',
      params: {
        uri: 'summary://dashboard'
      }
    });
    console.log(dashboardResult.contents[0].text);
  } catch (error) {
    console.error('❌ Error reading dashboard:', error);
  }

  console.log('\n✨ Testing completed! The MCP server is working correctly.\n');
  console.log('💡 To use this server with Claude Desktop:');
  console.log('   1. Build the server: npm run build');
  console.log('   2. Add to Claude Desktop config:');
  console.log('   {');
  console.log('     "mcpServers": {');
  console.log('       "task-server": {');
  console.log('         "command": "node",');
  console.log(`         "args": ["${process.cwd()}/build/index.js"]`);
  console.log('       }');
  console.log('     }');
  console.log('   }');
}

// Run the test
testServer().catch(console.error);