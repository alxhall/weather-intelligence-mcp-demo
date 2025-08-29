using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseRouting();

// Enhanced optimal-time endpoint with weather intelligence
app.MapGet("/optimal-time", async (string location, string activity, IHttpClientFactory httpClientFactory) =>
{
    try
    {
        var weatherService = new WeatherService(httpClientFactory);
        var optimalTime = await CalculateOptimalTimeWithWeather(location, activity, weatherService);
        return Results.Ok(new { 
            optimalTime = optimalTime.Time,
            reasoning = optimalTime.Reasoning,
            weatherConditions = optimalTime.WeatherConditions,
            confidence = optimalTime.Confidence 
        });
    }
    catch (Exception ex)
    {
        // Fallback to basic logic if weather service fails
        var fallbackTime = CalculateBasicOptimalTime(location, activity);
        return Results.Ok(new { 
            optimalTime = fallbackTime,
            reasoning = "Weather data unavailable - using basic recommendation",
            weatherConditions = "Unknown",
            confidence = "Low" 
        });
    }
});

// Add health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

app.Run();

static async Task<OptimalTimeResult> CalculateOptimalTimeWithWeather(string location, string activity, WeatherService weatherService)
{
    var weatherData = await weatherService.GetWeatherDataAsync(location);
    var activityPreferences = GetActivityPreferences(activity.ToLower());
    
    var bestTime = FindBestTimeSlot(weatherData, activityPreferences);
    
    return new OptimalTimeResult
    {
        Time = bestTime.Time,
        Reasoning = bestTime.Reasoning,
        WeatherConditions = bestTime.WeatherDescription,
        Confidence = bestTime.Confidence
    };
}

static string CalculateBasicOptimalTime(string location, string activity)
{
    var random = new Random();
    
    var timeRange = activity.ToLower() switch
    {
        "running" or "jogging" => (6, 8),
        "swimming" => (14, 16),
        "hiking" => (9, 11),
        "cycling" => (7, 9),
        "picnic" => (12, 14),
        "photography" => (17, 19),
        "fishing" => (5, 7),
        "gardening" => (8, 10),
        _ => (10, 12)
    };
    
    var baseHour = random.Next(timeRange.Item1, timeRange.Item2 + 1);
    var minutes = random.Next(0, 60);
    
    // Apply location adjustments
    if (location.ToLower().Contains("arctic") || location.ToLower().Contains("antarctica"))
        baseHour = Math.Min(23, baseHour + 2);
    else if (location.ToLower().Contains("desert") || location.ToLower().Contains("sahara"))
        baseHour = Math.Max(0, baseHour - 2);
    
    return $"{baseHour:D2}:{minutes:D2}";
}

static ActivityPreferences GetActivityPreferences(string activity)
{
    return activity switch
    {
        "running" or "jogging" => new ActivityPreferences
        {
            IdealTempRange = (5, 20),
            PreferredWindSpeed = (0, 15),
            AvoidRain = true,
            PreferredTimeRanges = [(6, 8), (18, 20)],
            ActivityType = "Cardio",
            Description = "Best in cool, dry conditions with light wind"
        },
        "swimming" => new ActivityPreferences
        {
            IdealTempRange = (20, 35),
            PreferredWindSpeed = (0, 20),
            AvoidRain = false,
            PreferredTimeRanges = [(11, 16)],
            ActivityType = "Water Sport",
            Description = "Best in warm, sunny conditions"
        },
        "hiking" => new ActivityPreferences
        {
            IdealTempRange = (10, 25),
            PreferredWindSpeed = (0, 25),
            AvoidRain = true,
            PreferredTimeRanges = [(8, 11), (15, 18)],
            ActivityType = "Outdoor Adventure",
            Description = "Best in moderate temperatures with good visibility"
        },
        "cycling" => new ActivityPreferences
        {
            IdealTempRange = (5, 25),
            PreferredWindSpeed = (0, 20),
            AvoidRain = true,
            PreferredTimeRanges = [(6, 9), (17, 19)],
            ActivityType = "Cardio",
            Description = "Best in cool, dry conditions with tailwind"
        },
        "picnic" => new ActivityPreferences
        {
            IdealTempRange = (15, 28),
            PreferredWindSpeed = (0, 15),
            AvoidRain = true,
            PreferredTimeRanges = [(11, 15)],
            ActivityType = "Social",
            Description = "Best in warm, pleasant weather with gentle breeze"
        },
        "photography" => new ActivityPreferences
        {
            IdealTempRange = (-10, 40),
            PreferredWindSpeed = (0, 30),
            AvoidRain = false,
            PreferredTimeRanges = [(5, 8), (17, 20)],
            ActivityType = "Creative",
            Description = "Best during golden hours, weather flexible"
        },
        "fishing" => new ActivityPreferences
        {
            IdealTempRange = (5, 30),
            PreferredWindSpeed = (0, 20),
            AvoidRain = false,
            PreferredTimeRanges = [(5, 8), (18, 21)],
            ActivityType = "Leisure",
            Description = "Best during dawn/dusk, overcast conditions preferred"
        },
        "gardening" => new ActivityPreferences
        {
            IdealTempRange = (10, 30),
            PreferredWindSpeed = (0, 20),
            AvoidRain = true,
            PreferredTimeRanges = [(7, 10), (16, 19)],
            ActivityType = "Hobby",
            Description = "Best in mild conditions, avoiding extreme heat"
        },
        _ => new ActivityPreferences
        {
            IdealTempRange = (10, 25),
            PreferredWindSpeed = (0, 20),
            AvoidRain = true,
            PreferredTimeRanges = [(9, 17)],
            ActivityType = "General",
            Description = "Best in moderate weather conditions"
        }
    };
}

static TimeSlotRecommendation FindBestTimeSlot(WeatherData weatherData, ActivityPreferences preferences)
{
    var bestScore = 0.0;
    var bestTime = "12:00";
    var bestReasoning = "Default midday recommendation";
    var bestWeather = "Unknown conditions";
    
    // Evaluate each preferred time range
    foreach (var (startHour, endHour) in preferences.PreferredTimeRanges)
    {
        for (int hour = startHour; hour <= endHour; hour++)
        {
            var hourlyConditions = weatherData.GetConditionsForHour(hour);
            var score = CalculateScore(hourlyConditions, preferences);
            
            if (score > bestScore)
            {
                bestScore = score;
                var minutes = new Random().Next(0, 60);
                bestTime = $"{hour:D2}:{minutes:D2}";
                bestReasoning = BuildReasoning(hourlyConditions, preferences, score);
                bestWeather = hourlyConditions.Description;
            }
        }
    }
    
    var confidence = bestScore switch
    {
        > 0.8 => "High",
        > 0.6 => "Medium",
        > 0.4 => "Low",
        _ => "Very Low"
    };
    
    return new TimeSlotRecommendation
    {
        Time = bestTime,
        Reasoning = bestReasoning,
        WeatherDescription = bestWeather,
        Confidence = confidence
    };
}

static double CalculateScore(HourlyWeather conditions, ActivityPreferences preferences)
{
    double score = 0.0;
    
    // Temperature score (0-0.4)
    var tempScore = 1.0;
    if (conditions.Temperature < preferences.IdealTempRange.Min || 
        conditions.Temperature > preferences.IdealTempRange.Max)
    {
        var tempDeviation = Math.Min(
            Math.Abs(conditions.Temperature - preferences.IdealTempRange.Min),
            Math.Abs(conditions.Temperature - preferences.IdealTempRange.Max)
        );
        tempScore = Math.Max(0, 1.0 - (tempDeviation / 20.0));
    }
    score += tempScore * 0.4;
    
    // Wind score (0-0.2)
    var windScore = conditions.WindSpeed <= preferences.PreferredWindSpeed.Max ? 1.0 : 
                   Math.Max(0, 1.0 - ((conditions.WindSpeed - preferences.PreferredWindSpeed.Max) / 30.0));
    score += windScore * 0.2;
    
    // Rain score (0-0.3)
    var rainScore = preferences.AvoidRain && conditions.HasRain ? 0.0 : 1.0;
    score += rainScore * 0.3;
    
    // Cloud cover bonus for some activities (0-0.1)
    var cloudBonus = preferences.ActivityType == "Photography" && conditions.CloudCover > 20 ? 0.1 : 0.0;
    score += cloudBonus;
    
    return Math.Min(1.0, score);
}

static string BuildReasoning(HourlyWeather conditions, ActivityPreferences preferences, double score)
{
    var reasons = new List<string>();
    
    if (conditions.Temperature >= preferences.IdealTempRange.Min && 
        conditions.Temperature <= preferences.IdealTempRange.Max)
        reasons.Add($"ideal temperature ({conditions.Temperature}°C)");
    else if (conditions.Temperature < preferences.IdealTempRange.Min)
        reasons.Add($"cooler than ideal ({conditions.Temperature}°C)");
    else
        reasons.Add($"warmer than ideal ({conditions.Temperature}°C)");
    
    if (conditions.WindSpeed <= preferences.PreferredWindSpeed.Max)
        reasons.Add($"favorable wind conditions ({conditions.WindSpeed} km/h)");
    else
        reasons.Add($"strong winds ({conditions.WindSpeed} km/h)");
    
    if (preferences.AvoidRain && !conditions.HasRain)
        reasons.Add("dry conditions");
    else if (!preferences.AvoidRain && conditions.HasRain)
        reasons.Add("rain suitable for activity");
    else if (conditions.HasRain)
        reasons.Add("rainy conditions (not ideal)");
    
    return $"Recommended due to {string.Join(", ", reasons)}. Confidence: {(score * 100):F0}%";
}

// Data models
public record OptimalTimeResult
{
    public string Time { get; init; } = "";
    public string Reasoning { get; init; } = "";
    public string WeatherConditions { get; init; } = "";
    public string Confidence { get; init; } = "";
}

public record ActivityPreferences
{
    public (int Min, int Max) IdealTempRange { get; init; }
    public (int Min, int Max) PreferredWindSpeed { get; init; }
    public bool AvoidRain { get; init; }
    public List<(int Start, int End)> PreferredTimeRanges { get; init; } = new();
    public string ActivityType { get; init; } = "";
    public string Description { get; init; } = "";
}

public record TimeSlotRecommendation
{
    public string Time { get; init; } = "";
    public string Reasoning { get; init; } = "";
    public string WeatherDescription { get; init; } = "";
    public string Confidence { get; init; } = "";
}

public class WeatherData
{
    public string Location { get; set; } = "";
    public List<HourlyWeather> HourlyForecasts { get; set; } = new();
    
    public HourlyWeather GetConditionsForHour(int hour)
    {
        return HourlyForecasts.FirstOrDefault(h => h.Hour == hour) ?? 
               new HourlyWeather 
               { 
                   Hour = hour, 
                   Temperature = 15, 
                   WindSpeed = 10, 
                   HasRain = false, 
                   CloudCover = 50,
                   Description = "Fair conditions"
               };
    }
}

public class HourlyWeather
{
    public int Hour { get; set; }
    public double Temperature { get; set; }
    public double WindSpeed { get; set; }
    public bool HasRain { get; set; }
    public int CloudCover { get; set; }
    public string Description { get; set; } = "";
}

public class WeatherService
{
    private readonly IHttpClientFactory _httpClientFactory;
    
    public WeatherService(IHttpClientFactory httpClientFactory)
    {
        _httpClientFactory = httpClientFactory;
    }
    
    public async Task<WeatherData> GetWeatherDataAsync(string location)
    {
        // For demo purposes, we'll simulate weather data
        // In production, you would call a real weather API like OpenWeatherMap
        return await SimulateWeatherData(location);
    }
    
    private async Task<WeatherData> SimulateWeatherData(string location)
    {
        await Task.Delay(100); // Simulate API call delay
        
        var random = new Random();
        var baseTemp = location.ToLower() switch
        {
            var l when l.Contains("arctic") || l.Contains("antarctica") => -10,
            var l when l.Contains("desert") || l.Contains("sahara") => 35,
            var l when l.Contains("tropical") => 28,
            _ => 15
        };
        
        var hourlyForecasts = new List<HourlyWeather>();
        
        for (int hour = 0; hour < 24; hour++)
        {
            // Temperature variation throughout the day
            var tempVariation = Math.Sin((hour - 6) * Math.PI / 12) * 8; // Peak at 2 PM, low at 2 AM
            var temperature = baseTemp + tempVariation + random.Next(-3, 4);
            
            // Wind typically calmer in early morning
            var windSpeed = Math.Max(5, 15 - Math.Abs(hour - 6) + random.Next(-5, 8));
            
            // Rain probability varies by time and location
            var rainProbability = location.ToLower().Contains("desert") ? 0.05 : 0.15;
            var hasRain = random.NextDouble() < rainProbability;
            
            // Cloud cover affects temperature and rain
            var cloudCover = hasRain ? random.Next(70, 100) : random.Next(10, 80);
            
            var description = GenerateWeatherDescription(temperature, windSpeed, hasRain, cloudCover);
            
            hourlyForecasts.Add(new HourlyWeather
            {
                Hour = hour,
                Temperature = Math.Round((double)temperature, 1),
                WindSpeed = Math.Round((double)windSpeed, 1),
                HasRain = hasRain,
                CloudCover = cloudCover,
                Description = description
            });
        }
        
        return new WeatherData
        {
            Location = location,
            HourlyForecasts = hourlyForecasts
        };
    }
    
    private string GenerateWeatherDescription(double temp, double wind, bool rain, int clouds)
    {
        var conditions = new List<string>();
        
        if (rain) conditions.Add("rainy");
        else if (clouds > 70) conditions.Add("overcast");
        else if (clouds > 40) conditions.Add("partly cloudy");
        else conditions.Add("clear");
        
        if (temp > 25) conditions.Add("warm");
        else if (temp < 5) conditions.Add("cold");
        else conditions.Add("mild");
        
        if (wind > 20) conditions.Add("windy");
        else if (wind < 8) conditions.Add("calm");
        
        return string.Join(", ", conditions);
    }
}
