# MCP Server Integration with Dual Interface Architecture

## Overview

This document outlines the implementation of a **unified MCP server** that serves both GitHub Copilot Chat and web applications through a dual interface architecture. The core weather intelligence is implemented once and accessed through two interfaces:

- **MCP Protocol Interface**: Direct integration with GitHub Copilot Chat via stdio
- **HTTP Bridge Interface**: REST API access for web applications

This approach ensures **single source of truth** for business logic while supporting multiple client types.

---

## Architecture Overview

```
                    Weather Intelligence Engine
                              ↓
    ┌─────────────────── MCP Server Core ───────────────────┐
    │                                                       │
    ▼                                                       ▼
MCP Protocol                                        HTTP Bridge
(stdio)                                            (Express.js)
    │                                                       │
    ▼                                                       ▼
GitHub Copilot Chat                                 Web Applications
                                                   (AspireApp.Web)
```

---

## 1. MCP Server Core Implementation

The foundation of our system is a sophisticated weather intelligence engine that:

- **Analyzes Weather Patterns**: Temperature, wind, precipitation forecasting
- **Activity-Specific Preferences**: Each activity has optimal conditions
- **Time-Based Recommendations**: Considers preferred time ranges (morning, evening)
- **Confidence Scoring**: Provides reliability indicators
- **Rich Reasoning**: Explains why specific times are recommended

### Key Features:

- ✅ **Weather Simulation**: Advanced hourly weather modeling
- ✅ **Activity Profiles**: Running, cycling, photography, swimming, etc.
- ✅ **Time Intelligence**: Golden hours, temperature curves, activity timing
- ✅ **Confidence Analysis**: High/Medium/Low recommendation confidence

---

## 2. Dual Interface Setup

### 2.1 MCP Protocol Interface (Copilot Chat)

**File**: `mcp-server.js`
**Transport**: Standard I/O (stdio)
**Usage**: Direct function calls from GitHub Copilot

```bash
# Start MCP server for Copilot integration
node mcp-server.js
```

**Configuration**: Add to VS Code settings or Copilot MCP config:

```json
{
  "github.copilot.chat.mcp.servers": {
    "optimal-time": {
      "command": "node",
      "args": ["path/to/mcp-server.js"]
    }
  }
}
```

### 2.2 HTTP Bridge Interface (Web Applications)

**File**: `http-bridge.js`
**Transport**: HTTP REST API
**Port**: 5001 (configurable)

```bash
# Start HTTP bridge for web applications
node http-bridge.js
```

**Endpoints**:

- `GET /optimal-time?location=<location>&activity=<activity>`
- `GET /health`

---

## 3. AspireApp.ApiService Integration

The API service now acts as a lightweight proxy that forwards requests to our MCP HTTP bridge:

### Updated Configuration:

```csharp
builder.Services.AddHttpClient("MCPServer", client =>
{
    // Points to MCP HTTP Bridge
    var mcpServerUrl = builder.Configuration["MCPServerBase:SERVICE_URI"] ?? "http://localhost:5001";
    client.BaseAddress = new Uri(mcpServerUrl);
});
```

### Endpoint Implementation:

```csharp
app.MapGet("/api/optimal-time", async (string location, string activity, IHttpClientFactory httpClientFactory) =>
{
    var httpClient = httpClientFactory.CreateClient("MCPServer");
    var response = await httpClient.GetAsync($"/optimal-time?location={Uri.EscapeDataString(location)}&activity={Uri.EscapeDataString(activity)}");

    if (response.IsSuccessStatusCode)
    {
        var content = await response.Content.ReadAsStringAsync();
        return Results.Content(content, "application/json");
    }

    return Results.Problem("Failed to get optimal time recommendation");
});
```

---

## 4. AspireApp.Web Frontend

The frontend remains **unchanged** - it continues to use the existing `OptimalTimeApiClient` which automatically benefits from the enhanced MCP intelligence.

### Existing Client:

```csharp
public class OptimalTimeApiClient(HttpClient httpClient)
{
    public async Task<OptimalTimeResponse?> GetOptimalTimeAsync(string location, string activity, CancellationToken cancellationToken = default)
    {
        var response = await httpClient.GetFromJsonAsync<OptimalTimeResponse>($"/api/optimal-time?location={Uri.EscapeDataString(location)}&activity={Uri.EscapeDataString(activity)}", cancellationToken);
        return response;
    }
}
```

---

## 5. Testing Both Interfaces

### 5.1 Test Web Interface

1. Start the HTTP bridge: `node http-bridge.js`
2. Start AspireApp: `dotnet run --project AspireApp.AppHost`
3. Access: `http://localhost:5001/optimal-time`
4. Use the beautiful web interface

### 5.2 Test Copilot Integration

1. Configure MCP server in VS Code settings
2. Restart VS Code
3. In Copilot Chat, ask: _"When should I go running in Stockholm?"_
4. Copilot uses the MCP server directly

### 5.3 Direct HTTP Testing

```powershell
# Test the bridge directly
curl "http://localhost:5001/optimal-time?location=Stockholm&activity=running"
```

---

## 6. Deployment Considerations

### Development:

```bash
# Terminal 1: MCP Server for Copilot
node mcp-server.js

# Terminal 2: HTTP Bridge for Web
node http-bridge.js

# Terminal 3: AspireApp
dotnet run --project AspireApp.AppHost
```

### Production:

- Use process managers (PM2, systemd) for Node.js services
- Configure reverse proxy (nginx, Apache) if needed
- Set appropriate environment variables for URLs
- Consider containerization for easy deployment

---

## 7. Benefits of This Architecture

### ✅ **Single Source of Truth**

- One weather intelligence engine
- Consistent recommendations across interfaces
- Easy to maintain and update

### ✅ **Multi-Client Support**

- Native Copilot Chat integration
- Web application compatibility
- Future-proof for other MCP clients

### ✅ **Protocol Flexibility**

- MCP for AI integrations
- HTTP for traditional web apps
- Easy to add WebSocket, gRPC, etc.

### ✅ **Development Efficiency**

- Write business logic once
- Test through multiple interfaces
- Rapid iteration and deployment

---

## 8. Future Enhancements

- **Real Weather APIs**: Integrate OpenWeatherMap, AccuWeather
- **Machine Learning**: Activity preference learning
- **Location Intelligence**: Timezone, seasonal adjustments
- **Caching Layer**: Redis for performance
- **Authentication**: Secure access to premium features
- **Analytics**: Usage tracking and optimization

---

## Notes

This architecture demonstrates **best practices** for modern AI-integrated applications:

- Clean separation of concerns
- Protocol-agnostic business logic
- Multiple interface support
- Easy testing and deployment
- Scalable and maintainable codebase
