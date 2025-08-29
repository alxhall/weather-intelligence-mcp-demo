Write-Host "Setting up MCP Server for GitHub Copilot Chat" -ForegroundColor Cyan
Write-Host ""
Write-Host "Add this to your VS Code settings.json:" -ForegroundColor Yellow
Write-Host ""
Write-Host "{" -ForegroundColor White
Write-Host "  `"github.copilot.chat.mcp.servers`": {" -ForegroundColor White  
Write-Host "    `"optimal-time`": {" -ForegroundColor White
Write-Host "      `"command`": `"node`"," -ForegroundColor White
Write-Host "      `"args`": [`"c:\\Users\\ahal.SPINIT\\JDex\\10-19 Development\\11 Code\\11.11 Windows\\Falkenberg\\falkenberg-2025\\workshops\\2.MCP_server\\MCPServerBase\\mcp-server.js`"]" -ForegroundColor White
Write-Host "    }" -ForegroundColor White
Write-Host "  }" -ForegroundColor White  
Write-Host "}" -ForegroundColor White
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Add the above to VS Code settings" -ForegroundColor White
Write-Host "2. Restart VS Code" -ForegroundColor White
Write-Host "3. Open Copilot Chat" -ForegroundColor White
Write-Host "4. Ask about optimal times!" -ForegroundColor White
