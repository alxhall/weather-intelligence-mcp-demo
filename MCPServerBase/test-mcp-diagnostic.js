#!/usr/bin/env node

/**
 * MCP Diagnostic Tool
 * Tests if the MCP server responds correctly to tool requests
 */

import { spawn } from 'child_process';

console.log('🔍 MCP Server Diagnostic Tool');
console.log('Testing if your MCP server responds to tool requests...\n');

const serverPath = "c:\\Users\\ahal.SPINIT\\JDex\\10-19 Development\\11 Code\\11.11 Windows\\Falkenberg\\falkenberg-2025\\workshops\\2.MCP_server\\MCPServerBase\\mcp-server.js";

const server = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'pipe']
});

// Test 1: List available tools
console.log('📡 Test 1: Requesting list of available tools...');

const listToolsRequest = {
  jsonrpc: "2.0",
  id: 1,
  method: "tools/list",
  params: {}
};

server.stdin.write(JSON.stringify(listToolsRequest) + '\n');

// Test 2: Call the optimal time tool
setTimeout(() => {
  console.log('📡 Test 2: Calling get_optimal_time tool...');
  
  const callToolRequest = {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: {
      name: "get_optimal_time",
      arguments: {
        location: "Falkenberg",
        activity: "swimming"
      }
    }
  };
  
  server.stdin.write(JSON.stringify(callToolRequest) + '\n');
}, 1000);

// Handle responses
let responseCount = 0;
server.stdout.on('data', (data) => {
  responseCount++;
  console.log(`\n✅ Response ${responseCount}:`);
  
  try {
    const response = JSON.parse(data.toString().trim());
    console.log(JSON.stringify(response, null, 2));
    
    if (response.result && response.result.tools) {
      console.log('\n🎉 MCP Server is working! Available tools:');
      response.result.tools.forEach(tool => {
        console.log(`   - ${tool.name}: ${tool.description}`);
      });
    }
    
    if (response.result && response.result.content) {
      console.log('\n🏊‍♂️ Swimming recommendation received!');
      response.result.content.forEach(content => {
        if (content.type === 'text') {
          console.log(content.text);
        }
      });
    }
  } catch (error) {
    console.log('📄 Raw response:', data.toString());
  }
});

server.stderr.on('data', (data) => {
  console.log('❌ Error:', data.toString());
});

server.on('close', (code) => {
  console.log(`\n🏁 Test completed (exit code: ${code})`);
  
  if (responseCount > 0) {
    console.log('✅ Your MCP server is responding correctly!');
    console.log('   If Copilot Chat isn\'t using it, try:');
    console.log('   1. Restart VS Code completely');
    console.log('   2. Try asking in the Copilot Chat panel (Ctrl+Shift+I)');
    console.log('   3. Be very specific: "When should I go swimming in Falkenberg based on weather?"');
  } else {
    console.log('❌ MCP server not responding. Check for errors above.');
  }
});

// Cleanup after 5 seconds
setTimeout(() => {
  server.kill();
}, 5000);
