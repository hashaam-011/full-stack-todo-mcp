#!/usr/bin/env node

/**
 * Simple MCP Client Test
 * Tests the MCP server by sending actual MCP protocol messages
 */

import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function testMCPServer() {
  console.log('🧪 Testing MCP Server Protocol Communication...\n');

  // Start the MCP server as a child process
  const serverPath = join(__dirname, 'build', 'index.js');
  const serverProcess = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  let responseData = '';
  
  // Set up response handling
  serverProcess.stdout.on('data', (data) => {
    responseData += data.toString();
    console.log('📥 Server Response:', data.toString().trim());
  });

  serverProcess.stderr.on('data', (data) => {
    console.log('📢 Server Log:', data.toString().trim());
  });

  // Helper function to send MCP requests
  const sendRequest = (request) => {
    const message = JSON.stringify(request) + '\n';
    console.log('📤 Sending Request:', JSON.stringify(request, null, 2));
    serverProcess.stdin.write(message);
  };

  // Wait a moment for server to initialize
  await new Promise(resolve => setTimeout(resolve, 1000));

  try {
    // Test 1: Initialize the connection
    console.log('\n🔌 Test 1: Initialize Connection');
    sendRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: {
          name: 'test-client',
          version: '1.0.0'
        }
      }
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 2: List available tools
    console.log('\n🛠️ Test 2: List Tools');
    sendRequest({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
      params: {}
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 3: Call a tool (create task)
    console.log('\n📋 Test 3: Create Task');
    sendRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'create-task',
        arguments: {
          title: 'MCP Protocol Test Task',
          description: 'This task was created through the MCP protocol',
          priority: 'high',
          tags: ['mcp', 'protocol', 'test']
        }
      }
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 4: List resources
    console.log('\n📊 Test 4: List Resources');
    sendRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'resources/list',
      params: {}
    });

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Test 5: Read a resource
    console.log('\n📈 Test 5: Read Dashboard Resource');
    sendRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'resources/read',
      params: {
        uri: 'summary://dashboard'
      }
    });

    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log('\n✅ MCP Protocol tests completed!');
    
  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    // Clean up
    serverProcess.kill();
    console.log('\n🔧 Server process terminated');
  }
}

// Run the test
testMCPServer().catch(console.error);