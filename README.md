# Weather Intelligence MCP Demo

A demonstration of Model Context Protocol (MCP) integration with weather intelligence, featuring dual interface architecture serving both web applications and VS Code Copilot Chat.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Copilot Chat  │────│   MCP Server     │    │   HTTP Bridge   │
│                 │    │ (auto-started)   │    │ (port 5001)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                        │
                                                        │
                               ┌─────────────────┐     │
                               │   Blazor Web    │─────┘
                               │   Application   │
                               └─────────────────┘
```

## 🚀 Quick Start Guide

### Prerequisites

- .NET 9.0 SDK
- Node.js (v18 or later)
- VS Code with Copilot Chat extension

### Step 1: Start the Aspire Application

```powershell
cd AspireApp
dotnet run --project AspireApp.AppHost/AspireApp.AppHost.csproj
```

This will start:

- 🌐 Blazor Web Application (check console output for port)
- 🔌 API Service with weather endpoints
- 📊 Aspire Dashboard for monitoring

### Step 2: Start the HTTP Bridge (for Web Integration)

**Open a new terminal** and run:

```powershell
cd MCPServerBase
node http-bridge.js
```

You should see:

```
🌉 HTTP Bridge for MCP Server
🚀 Server running on http://localhost:5001
📡 Endpoints:
   GET /optimal-time?location=<location>&activity=<activity>
   GET /health
```

### Step 3: MCP Server Configuration (One-time setup)

The MCP server is automatically managed by VS Code. Ensure your VS Code settings include:

**File: `.vscode/settings.json`**

```json
{
  "mcp.mcpServers": {
    "optimal-time": {
      "command": "node",
      "args": ["workshops/MCPServerBase/mcp-server.js"]
    }
  }
}
```

**Note:** Restart VS Code after adding MCP configuration.

## 🎯 Demo Scenarios

### 1. Test Copilot Chat Integration

Ask Copilot Chat any of these questions:

- "When should I go swimming in Falkenberg?"
- "What's the best time for running in New York?"
- "When should I use the SPA at Falkenberg strandbad?"
- "Optimal time for photography in Tokyo?"

Expected response format:

```
🌟 Optimal Time Recommendation
📍 Location: [Location]
🎯 Activity: [Activity]
⏰ Perfect Time: [Time]
🌤️ Weather: [Conditions]
✅ Confidence: High/Medium/Low

💡 Why this time?
[Detailed reasoning with temperature, wind, conditions, etc.]
```

### 2. Test Web Application

1. Navigate to the Blazor application (URL shown in Aspire console)
2. Use the weather interface to request optimal times
3. Verify the same intelligent responses as Copilot Chat

### 3. Direct API Testing

Test the HTTP bridge directly:

```
http://localhost:5001/optimal-time?location=Stockholm,Sweden&activity=cycling
```

## 🧠 Weather Intelligence Features

The system provides sophisticated weather analysis including:

- **Real Weather API Integration**: Uses existing AspireApp weather endpoints (`/weatherforecast`, `/antarticaweather`) as data source
- **Activity-Specific Preferences**: Swimming prefers warm weather, running prefers cooler conditions
- **Time-Based Optimization**: Morning vs. afternoon preferences per activity
- **Wind Analysis**: Considers wind speed impact on different activities
- **Confidence Scoring**: Rates recommendation quality based on condition alignment
- **Location Awareness**: Automatically routes Antarctica locations to specialized endpoint
- **Intelligent Fallback**: Falls back to simulation if weather API is unavailable
- **Weather Condition Translation**: Converts summary strings (Freezing, Scorching, etc.) into detailed weather parameters

### Supported Activities

- `swimming` - Prefers warm, calm conditions
- `running` - Prefers cool, dry conditions with light wind
- `cycling` - Balances temperature and wind considerations
- `hiking` - Considers temperature and precipitation
- `photography` - Optimizes for lighting conditions
- `picnic` - Prioritizes pleasant, dry weather
- `fishing` - Considers wind and weather stability
- `gardening` - Balances sun and comfortable working conditions

## 🔧 Troubleshooting

### Web Application Shows Connection Error

```
No connection could be made because the target machine actively refused it. (localhost:5001)
```

**Solution**: Ensure the HTTP bridge is running on port 5001

```powershell
cd MCPServerBase
node http-bridge.js
```

### Copilot Chat Not Using MCP Server

**Solution**:

1. Verify `.vscode/settings.json` has correct MCP configuration
2. Restart VS Code completely
3. Test with specific weather-related questions

### MCP Server Module Not Found

**Solution**: Ensure you're in the correct directory:

```powershell
cd MCPServerBase
ls  # Should show mcp-server.js and http-bridge.js
```

## 📁 Project Structure

```
workshops/
├── AspireApp/          # .NET Aspire Application
│   ├── AspireApp.AppHost/                  # Orchestration host
│   ├── AspireApp.ApiService/               # Weather API proxy
│   ├── AspireApp.Web/                      # Blazor frontend
│   └── AspireApp.ServiceDefaults/          # Shared configuration
├── MCPServerBase/             # MCP Server & HTTP Bridge
│   ├── mcp-server.js                       # MCP protocol server
│   ├── http-bridge.js                      # HTTP REST API bridge
│   └── package.json                        # Node.js dependencies
└── .vscode/
    └── settings.json                       # MCP server configuration
```

## 🎓 Learning Outcomes

This demo illustrates:

1. **Model Context Protocol Integration**: How to extend VS Code Copilot with custom intelligence
2. **Dual Interface Architecture**: Same AI logic serving both chat and web interfaces
3. **Weather Intelligence**: Activity-specific recommendations with confidence scoring
4. **Modern .NET Stack**: Aspire orchestration with Blazor Server frontend
5. **Protocol Translation**: MCP to HTTP bridge for web application integration
6. **API Integration Patterns**: How MCP servers can consume existing REST APIs for enhanced intelligence
7. **Graceful Degradation**: Fallback mechanisms when external services are unavailable

### 🔗 Weather Data Integration

The optimal-time functionality now integrates with the existing weather endpoints:

- **Primary Data Source**: `GET /weatherforecast` for general locations
- **Specialized Routing**: `GET /antarticaweather` for Antarctic locations
- **Data Enhancement**: Converts weather summaries into detailed hourly forecasts
- **Condition Mapping**:
  - `Freezing`/`Bracing` → Strong winds, cold temperatures, possible precipitation
  - `Scorching`/`Sweltering` → Low humidity, light winds, high temperatures
  - `Chilly`/`Cool` → Moderate winds, possible rain
  - Other conditions → Balanced parameters
- **Unified Intelligence**: Same weather engine serves both web UI and Copilot Chat## 🔄 Development Workflow

1. **Modify Weather Logic**: Edit the `WeatherService` class in `mcp-server.js`
2. **Test in Copilot Chat**: Ask weather questions to validate MCP integration
3. **Test in Web App**: Use Blazor interface to verify HTTP bridge functionality
4. **Deploy Changes**: Both interfaces automatically use the updated intelligence

### 🌐 Weather API Integration Workflow

1. **Update Weather Endpoints**: Modify `/weatherforecast` or `/antarticaweather` in `AspireApp.ApiService`
2. **Automatic Integration**: MCP servers automatically fetch and use the updated data
3. **Enhanced Intelligence**: Weather condition improvements are immediately available to both interfaces
4. **Real API Migration**: Replace mock data with real weather services (OpenWeatherMap, etc.) for production

The beauty of this architecture is that you maintain one weather intelligence engine that serves multiple interfaces seamlessly, while being able to upgrade the underlying weather data source independently!

## 📚 Additional Resources

- [Model Context Protocol Documentation](https://spec.modelcontextprotocol.io/)
- [.NET Aspire Documentation](https://learn.microsoft.com/en-us/dotnet/aspire/)
- [VS Code Copilot Chat Extension](https://marketplace.visualstudio.com/items?itemName=GitHub.copilot-chat)
