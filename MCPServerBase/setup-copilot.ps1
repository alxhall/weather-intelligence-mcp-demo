#!/usr/bin/env powershell

Write-Host "🔧 Setting up MCP Server for GitHub Copilot Chat" -ForegroundColor Cyan

# VS Code settings path
$settingsPath = "$env:APPDATA\Code\User\settings.json"

Write-Host "📁 VS Code settings path: $settingsPath" -ForegroundColor Yellow

# MCP Server configuration to add
Write-Host "📝 Add this configuration to your VS Code settings.json:" -ForegroundColor Yellow
Write-Host ""
Write-Host '{' -ForegroundColor White
Write-Host '  "github.copilot.chat.mcp.servers": {' -ForegroundColor White
Write-Host '    "optimal-time": {' -ForegroundColor White
Write-Host '      "command": "node",' -ForegroundColor White
Write-Host '      "args": ["c:\\Users\\ahal.SPINIT\\JDex\\10-19 Development\\11 Code\\11.11 Windows\\Falkenberg\\falkenberg-2025\\workshops\\2.MCP_server\\MCPServerBase\\mcp-server.js"]' -ForegroundColor White
Write-Host '    }' -ForegroundColor White
Write-Host '  }' -ForegroundColor White
Write-Host '}' -ForegroundColor White
Write-Host ""

if (Test-Path $settingsPath) {
    Write-Host "✅ Found existing settings.json at $settingsPath" -ForegroundColor Green
    Write-Host "   Please add the above configuration manually" -ForegroundColor Yellow
} else {
    Write-Host "❌ settings.json not found at $settingsPath" -ForegroundColor Red
    Write-Host "   You'll need to create it manually" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🔄 Next steps:" -ForegroundColor Cyan
Write-Host "1. Add the MCP configuration to VS Code settings" -ForegroundColor White
Write-Host "2. Restart VS Code" -ForegroundColor White
Write-Host "3. Open Copilot Chat" -ForegroundColor White
Write-Host "4. Ask: 'When should I go running in Stockholm?'" -ForegroundColor White
Write-Host ""
Write-Host "🎯 The MCP server will be automatically started when Copilot needs it!" -ForegroundColor Green
