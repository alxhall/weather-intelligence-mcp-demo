import { spawn } from "child_process";
import { createReadStream } from "fs";

// Test MCP server with direct stdio communication
console.log("🧪 Testing MCP Server Direct Communication...\n");

const server = spawn("node", ["mcp-server.js"], {
  cwd: process.cwd(),
  stdio: ["pipe", "pipe", "inherit"],
});

// Send MCP request to list tools
const listToolsRequest = {
  jsonrpc: "2.0",
  id: 1,
  method: "tools/list",
  params: {},
};

// Send request
server.stdin.write(JSON.stringify(listToolsRequest) + "\n");

// Handle response
server.stdout.on("data", (data) => {
  try {
    const response = JSON.parse(data.toString());
    console.log("📡 MCP Response:", JSON.stringify(response, null, 2));

    if (response.result && response.result.tools) {
      console.log("\n✅ MCP Server is working! Available tools:");
      response.result.tools.forEach((tool) => {
        console.log(`   - ${tool.name}: ${tool.description}`);
      });
    }
  } catch (error) {
    console.log("📄 Raw response:", data.toString());
  }
});

server.on("close", (code) => {
  console.log(`\n🏁 MCP server exited with code ${code}`);
});

// Test for 5 seconds then close
setTimeout(() => {
  server.kill();
}, 5000);
