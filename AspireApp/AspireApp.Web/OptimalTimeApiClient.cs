namespace AspireApp.Web;

public class OptimalTimeApiClient(HttpClient httpClient)
{
    public async Task<OptimalTimeResponse?> GetOptimalTimeAsync(string location, string activity, CancellationToken cancellationToken = default)
    {
        var response = await httpClient.GetFromJsonAsync<OptimalTimeResponse>($"/api/optimal-time?location={Uri.EscapeDataString(location)}&activity={Uri.EscapeDataString(activity)}", cancellationToken);
        return response;
    }
}

public record OptimalTimeResponse(
    string OptimalTime, 
    string Reasoning, 
    string WeatherConditions, 
    string Confidence
);
