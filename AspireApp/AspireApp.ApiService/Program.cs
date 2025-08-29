var builder = WebApplication.CreateBuilder(args);

// Add service defaults & Aspire client integrations.
builder.AddServiceDefaults();

// Add services to the container.
builder.Services.AddProblemDetails();
builder.Services.AddHttpClient("MCPServer", client =>
{
    // Point to our MCP HTTP Bridge instead of the old C# server
    var mcpServerUrl = builder.Configuration["MCPServerBase:SERVICE_URI"] ?? "http://localhost:5001";
    client.BaseAddress = new Uri(mcpServerUrl);
});

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

string[] summaries = ["Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"];

app.MapGet("/weatherforecast", () =>
{
    var forecast = Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast");

app.MapGet("antarticaweather", () =>
{
    var forecast = Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-70, 10),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
});

app.MapGet("/api/optimal-time", async (string location, string activity, IHttpClientFactory httpClientFactory) =>
{
    try
    {
        var httpClient = httpClientFactory.CreateClient("MCPServer");
        var response = await httpClient.GetAsync($"/optimal-time?location={Uri.EscapeDataString(location)}&activity={Uri.EscapeDataString(activity)}");
        
        if (response.IsSuccessStatusCode)
        {
            var mcpResponse = await response.Content.ReadFromJsonAsync<OptimalTimeResponse>();
            return Results.Ok(mcpResponse);
        }
        else
        {
            return Results.Problem($"MCP Server returned status: {response.StatusCode}");
        }
    }
    catch (Exception ex)
    {
        return Results.Problem($"Error calling MCP Server: {ex.Message}");
    }
})
.WithName("GetOptimalTime");



app.MapDefaultEndpoints();

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}

record OptimalTimeResponse(
    string OptimalTime, 
    string Reasoning, 
    string WeatherConditions, 
    string Confidence
);
