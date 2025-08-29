# 🌟 Optimal Time MCP Server

This is a **Model Context Protocol (MCP) server** that provides weather-intelligent activity timing recommendations directly to GitHub Copilot Chat.

## 🚀 What This Does

Instead of making HTTP requests to a web API, this MCP server integrates directly with GitHub Copilot, allowing you to ask for activity recommendations naturally in chat:

**Example Chat Interactions:**

- _"When should I go running in Stockholm today?"_
- _"What's the best time for photography in Paris?"_
- _"Find the optimal time for a picnic in Sydney"_

## 📋 Setup Instructions

### 1. **Install Dependencies** ✅

```bash
npm install
```

### 2. **Configure GitHub Copilot**

You need to tell GitHub Copilot about your MCP server. There are two ways:

#### **Option A: VS Code Settings (Recommended)**

1. Open VS Code Settings (`Ctrl+,`)
2. Search for "copilot mcp"
3. Edit `settings.json` and add:

```json
{
  "github.copilot.chat.mcp.servers": {
    "optimal-time": {
      "command": "node",
      "args": [
        "c:\\Users\\ahal.SPINIT\\JDex\\10-19 Development\\11 Code\\11.11 Windows\\Falkenberg\\falkenberg-2025\\workshops\\2.MCP_server\\MCPServerBase\\mcp-server.js"
      ]
    }
  }
}
```

#### **Option B: Global MCP Configuration**

Copy the configuration to Copilot's global config:

```json
// Location: %APPDATA%\Code\User\globalStorage\github.copilot-chat\mcp.json
{
  "mcpServers": {
    "optimal-time": {
      "command": "node",
      "args": ["c:\\path\\to\\your\\mcp-server.js"]
    }
  }
}
```

### 3. **Restart VS Code**

After configuring, restart VS Code for the changes to take effect.

## 🎯 Usage in Copilot Chat

Once configured, you can use natural language in Copilot Chat:

```
You: "When is the best time to go cycling in Stockholm?"

Copilot: I'll check the weather conditions for cycling in Stockholm.

[Uses get_optimal_time tool]

🌟 Optimal Time Recommendation

📍 Location: Stockholm
🎯 Activity: cycling
⏰ Perfect Time: 14:32
🌤️ Weather: mild, dry
✅ Confidence: High

💡 Why this time?
Recommended due to ideal temperature (18.2°C), favorable wind conditions (12 km/h), dry conditions. Confidence: 87%
```

## 🛠️ Available Functions

The MCP server provides one main function:

### `get_optimal_time`

- **location**: Any city/location (e.g., "Stockholm, Sweden")
- **activity**: running, cycling, hiking, swimming, fishing, photography, picnic, gardening

## 🧠 Intelligence Features

- **Weather Analysis**: Simulates hourly weather forecasts
- **Activity Preferences**: Each activity has optimal temperature, wind, and rain thresholds
- **Confidence Scoring**: Provides confidence levels based on weather suitability
- **Smart Reasoning**: Explains why a particular time is recommended

## 🔧 Technical Details

- **Protocol**: Model Context Protocol (MCP) v1.0
- **Runtime**: Node.js 18+
- **Transport**: Standard I/O (stdio)
- **Dependencies**: @modelcontextprotocol/sdk

## 🎨 Integration with Your Existing UI

Your beautiful Blazor frontend (`OptimalTime.razor`) can still work alongside this MCP server. Users can choose:

- **Web Interface**: Visual, interactive experience
- **Copilot Chat**: Quick, conversational queries

## 🐛 Troubleshooting

1. **MCP Server Not Found**: Ensure the path in your configuration is correct
2. **Node.js Not Found**: Install Node.js 18+ from nodejs.org
3. **VS Code Not Recognizing**: Restart VS Code after configuration changes
4. **Permission Errors**: Run VS Code as administrator if needed

## 🚀 Next Steps

1. **Test the Integration**: Try asking Copilot for activity recommendations
2. **Enhance Weather Data**: Connect to a real weather API (OpenWeatherMap, etc.)
3. **Add More Activities**: Extend the activity preferences system
4. **Location Intelligence**: Add timezone and seasonal considerations
