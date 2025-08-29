#!/usr/bin/env node

/**
 * MCP Server for Optimal Time Recommendations
 * This server provides weather-intelligent activity timing recommendations
 * that can be used directly by GitHub Copilot Chat
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

// Weather intelligence functions (converted from C#)
class WeatherService {
  constructor() {
    // Base URL for the AspireApp API service
    this.aspireApiUrl = "http://localhost:5000"; // Default Aspire API port

    // Enhanced activity preferences matching C# server sophistication
    this.activityPreferences = {
      running: {
        idealTempRange: [5, 20],
        preferredWindSpeed: [0, 15],
        avoidRain: true,
        preferredTimeRanges: [
          [6, 8],
          [18, 20],
        ],
        activityType: "Cardio",
        description: "Best in cool, dry conditions with light wind",
      },
      jogging: {
        idealTempRange: [5, 20],
        preferredWindSpeed: [0, 15],
        avoidRain: true,
        preferredTimeRanges: [
          [6, 8],
          [18, 20],
        ],
        activityType: "Cardio",
        description: "Best in cool, dry conditions with light wind",
      },
      swimming: {
        idealTempRange: [20, 35],
        preferredWindSpeed: [0, 20],
        avoidRain: false,
        preferredTimeRanges: [[11, 16]],
        activityType: "Water Sport",
        description: "Best in warm, sunny conditions",
      },
      hiking: {
        idealTempRange: [10, 25],
        preferredWindSpeed: [0, 25],
        avoidRain: true,
        preferredTimeRanges: [
          [8, 11],
          [15, 18],
        ],
        activityType: "Outdoor Adventure",
        description: "Best in moderate temperatures with good visibility",
      },
      cycling: {
        idealTempRange: [5, 25],
        preferredWindSpeed: [0, 20],
        avoidRain: true,
        preferredTimeRanges: [
          [6, 9],
          [17, 19],
        ],
        activityType: "Cardio",
        description: "Best in cool, dry conditions with tailwind",
      },
      picnic: {
        idealTempRange: [15, 28],
        preferredWindSpeed: [0, 15],
        avoidRain: true,
        preferredTimeRanges: [[11, 15]],
        activityType: "Social",
        description: "Best in warm, pleasant weather with gentle breeze",
      },
      photography: {
        idealTempRange: [-10, 40],
        preferredWindSpeed: [0, 30],
        avoidRain: false,
        preferredTimeRanges: [
          [5, 8],
          [17, 20],
        ],
        activityType: "Creative",
        description: "Best during golden hours, weather flexible",
      },
      fishing: {
        idealTempRange: [5, 30],
        preferredWindSpeed: [0, 20],
        avoidRain: false,
        preferredTimeRanges: [
          [5, 8],
          [18, 21],
        ],
        activityType: "Leisure",
        description: "Best during dawn/dusk, overcast conditions preferred",
      },
      gardening: {
        idealTempRange: [10, 30],
        preferredWindSpeed: [0, 20],
        avoidRain: true,
        preferredTimeRanges: [
          [7, 10],
          [16, 19],
        ],
        activityType: "Hobby",
        description: "Best in mild conditions, avoiding extreme heat",
      },
    };
  }

  async getOptimalTime(location, activity) {
    try {
      // Get weather data (try real API first, fall back to simulation)
      const weatherData = await this.getWeatherData(location);
      const preferences =
        this.activityPreferences[activity.toLowerCase()] ||
        this.getDefaultPreferences();

      let bestTime = null;
      let bestScore = -1;
      let bestWeather = null;

      // Enhanced scoring that considers preferred time ranges
      for (const hour of weatherData.hourlyForecast) {
        const score = this.calculateEnhancedScore(hour, preferences);
        if (score > bestScore) {
          bestScore = score;
          bestTime = hour.time;
          bestWeather = hour;
        }
      }

      const confidence =
        bestScore > 80 ? "High" : bestScore > 60 ? "Medium" : "Low";

      return {
        optimalTime: bestTime,
        reasoning: this.generateReasoning(bestWeather, preferences, bestScore),
        weatherConditions: this.getWeatherDescription(bestWeather),
        confidence: confidence,
        location: location,
        activity: activity,
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to analyze weather for ${location}: ${error.message}`
      );
    }
  }

  // Fetch real weather data from AspireApp API
  async fetchRealWeatherData(location) {
    try {
      // Determine if we should use antarctica endpoint based on location
      const isAntarctica =
        location.toLowerCase().includes("antarctica") ||
        location.toLowerCase().includes("antarctic");

      const endpoint = isAntarctica ? "antarticaweather" : "weatherforecast";
      const response = await fetch(`${this.aspireApiUrl}/${endpoint}`);

      if (!response.ok) {
        console.log(
          `Weather API returned ${response.status}, falling back to simulation`
        );
        return null;
      }

      const weatherData = await response.json();

      // Convert the weather forecast data to our format
      if (weatherData && weatherData.length > 0) {
        // Use today's forecast (first item)
        const todayForecast = weatherData[0];
        return {
          temperature: todayForecast.temperatureC,
          condition: todayForecast.summary || "Unknown",
          // Generate reasonable values based on the temperature and condition
          windSpeed: this.generateWindFromCondition(
            todayForecast.summary,
            todayForecast.temperatureC
          ),
          precipitation: this.generatePrecipitationFromCondition(
            todayForecast.summary
          ),
          humidity: this.generateHumidityFromCondition(
            todayForecast.summary,
            todayForecast.temperatureC
          ),
        };
      }
    } catch (error) {
      console.log(
        `Error fetching weather data: ${error.message}, falling back to simulation`
      );
    }

    return null; // Fall back to simulation
  }

  // Generate reasonable wind speed based on weather condition and temperature
  generateWindFromCondition(condition, temperature) {
    const conditionLower = (condition || "mild").toLowerCase();

    if (
      conditionLower.includes("freezing") ||
      conditionLower.includes("bracing")
    ) {
      return 15 + Math.random() * 20; // Strong winds in cold conditions
    } else if (
      conditionLower.includes("scorching") ||
      conditionLower.includes("sweltering")
    ) {
      return 5 + Math.random() * 15; // Light to moderate winds in hot conditions
    } else if (
      conditionLower.includes("chilly") ||
      conditionLower.includes("cool")
    ) {
      return 8 + Math.random() * 12; // Moderate winds in cool conditions
    }

    return 5 + Math.random() * 15; // Default moderate winds
  }

  // Generate precipitation based on weather condition
  generatePrecipitationFromCondition(condition) {
    const conditionLower = (condition || "mild").toLowerCase();

    if (
      conditionLower.includes("freezing") ||
      conditionLower.includes("bracing")
    ) {
      return Math.random() * 2; // Light snow/sleet
    } else if (conditionLower.includes("chilly")) {
      return Math.random() * 3; // Possible light rain
    }

    return 0; // Assume dry for other conditions
  }

  // Generate humidity based on weather condition and temperature
  generateHumidityFromCondition(condition, temperature) {
    const conditionLower = (condition || "mild").toLowerCase();

    if (
      conditionLower.includes("scorching") ||
      conditionLower.includes("sweltering")
    ) {
      return 30 + Math.random() * 20; // Low humidity in very hot conditions
    } else if (
      conditionLower.includes("balmy") ||
      conditionLower.includes("warm")
    ) {
      return 50 + Math.random() * 30; // Moderate to high humidity
    } else if (
      conditionLower.includes("freezing") ||
      conditionLower.includes("bracing")
    ) {
      return 60 + Math.random() * 30; // Higher humidity in cold conditions
    }

    return 40 + Math.random() * 40; // Default range
  }

  async getWeatherData(location) {
    // Try to fetch real weather data first
    const realWeatherData = await this.fetchRealWeatherData(location);

    if (realWeatherData) {
      // Use real weather data as base and generate hourly variations
      return this.generateHourlyFromBase(realWeatherData, location);
    }

    // Fall back to original simulation logic
    return this.simulateWeatherData(location);
  }

  generateHourlyFromBase(baseWeather, location) {
    const hourlyForecast = [];

    for (let hour = 6; hour <= 22; hour++) {
      const time = `${hour.toString().padStart(2, "0")}:${Math.floor(
        Math.random() * 60
      )
        .toString()
        .padStart(2, "0")}`;

      // Create variations around the base temperature
      const tempVariation = (Math.random() - 0.5) * 6; // ±3°C variation
      const temperature =
        Math.round((baseWeather.temperature + tempVariation) * 10) / 10;

      // Wind variations
      const windVariation = (Math.random() - 0.5) * 10; // ±5 km/h variation
      const windSpeed = Math.max(
        0,
        Math.round((baseWeather.windSpeed + windVariation) * 10) / 10
      );

      // Weather condition variations based on temperature
      let condition = baseWeather.condition.toLowerCase();
      if (temperature < 0) condition = "dry, cold";
      else if (temperature < 10) condition = "dry, cool";
      else if (temperature < 20) condition = "dry, mild";
      else if (temperature < 30) condition = "dry, warm";
      else condition = "dry, hot";

      // Use base precipitation with slight variations
      const precipitationVariation = (Math.random() - 0.5) * 1;
      const precipitation = Math.max(
        0,
        Math.round((baseWeather.precipitation + precipitationVariation) * 10) /
          10
      );

      if (precipitation > 0) {
        condition = condition.replace(
          "dry",
          precipitation > 2 ? "rainy" : "drizzly"
        );
      }

      hourlyForecast.push({
        time,
        temperature,
        windSpeed,
        condition,
        precipitation,
        humidity:
          Math.round((baseWeather.humidity + (Math.random() - 0.5) * 15) * 10) /
          10,
      });
    }

    return { hourlyForecast };
  }

  simulateWeatherData(location) {
    const baseTemp = this.getBaseTemperature(location);
    const hourlyForecast = [];

    for (let hour = 6; hour <= 22; hour++) {
      const temp =
        baseTemp +
        Math.sin(((hour - 6) * Math.PI) / 16) * 8 +
        (Math.random() - 0.5) * 4;
      const wind = 10 + Math.random() * 20;
      const rain = Math.random() < 0.3 ? Math.random() * 5 : 0;

      // Generate weather condition based on temperature and precipitation
      let condition;
      if (temp < 0) condition = "dry, cold";
      else if (temp < 10) condition = "dry, cool";
      else if (temp < 20) condition = "dry, mild";
      else if (temp < 30) condition = "dry, warm";
      else condition = "dry, hot";

      if (rain > 0) {
        condition = condition.replace("dry", rain > 2 ? "rainy" : "drizzly");
      }

      hourlyForecast.push({
        time: `${hour.toString().padStart(2, "0")}:${Math.floor(
          Math.random() * 60
        )
          .toString()
          .padStart(2, "0")}`,
        temperature: Math.round(temp * 10) / 10,
        windSpeed: Math.round(wind),
        condition,
        precipitation: Math.round(rain * 10) / 10,
        humidity: 40 + Math.random() * 40,
      });
    }

    return { hourlyForecast };
  }

  getBaseTemperature(location) {
    const locationTemps = {
      stockholm: 15,
      paris: 18,
      london: 16,
      newyork: 20,
      tokyo: 22,
      sydney: 25,
      sahara: 45,
      antarctica: -20,
      hawaii: 28,
      dubai: 35,
    };

    const key = location.toLowerCase().replace(/[^a-z]/g, "");
    return locationTemps[key] || 20;
  }

  getDefaultPreferences() {
    return {
      idealTempRange: [10, 25],
      preferredWindSpeed: [0, 20],
      avoidRain: true,
      preferredTimeRanges: [[9, 17]],
      activityType: "General",
      description: "Best in moderate weather conditions",
    };
  }

  calculateEnhancedScore(weather, preferences) {
    let score = 100;

    // Temperature scoring - enhanced with ideal ranges
    const [minTemp, maxTemp] = preferences.idealTempRange;
    if (weather.temperature < minTemp) {
      score -= (minTemp - weather.temperature) * 3;
    } else if (weather.temperature > maxTemp) {
      score -= (weather.temperature - maxTemp) * 2;
    }

    // Wind scoring - enhanced with preferred ranges
    const [minWind, maxWind] = preferences.preferredWindSpeed;
    if (weather.windSpeed < minWind) {
      score -= (minWind - weather.windSpeed) * 1;
    } else if (weather.windSpeed > maxWind) {
      score -= (weather.windSpeed - maxWind) * 2;
    }

    // Rain scoring - enhanced with activity-specific tolerance
    if (preferences.avoidRain && weather.precipitation > 0) {
      score -= weather.precipitation * 15; // Heavy penalty for rain-sensitive activities
    } else if (!preferences.avoidRain && weather.precipitation > 0) {
      score -= weather.precipitation * 2; // Light penalty for rain-tolerant activities
    }

    // Time preference bonus - NEW FEATURE matching C# server
    const currentHour = parseInt(weather.time.split(":")[0]);
    let timeBonus = 0;
    for (const [startHour, endHour] of preferences.preferredTimeRanges) {
      if (currentHour >= startHour && currentHour <= endHour) {
        timeBonus = 20; // Significant bonus for preferred time ranges
        break;
      }
    }
    score += timeBonus;

    return Math.max(0, score);
  }

  calculateScore(weather, preferences) {
    // Legacy method for backward compatibility
    return this.calculateEnhancedScore(weather, preferences);
  }

  generateReasoning(weather, preferences, score) {
    const reasons = [];

    // Temperature analysis
    const [minTemp, maxTemp] = preferences.idealTempRange;
    if (weather.temperature >= minTemp && weather.temperature <= maxTemp) {
      reasons.push(`ideal temperature (${weather.temperature}°C)`);
    } else if (weather.temperature < minTemp) {
      reasons.push(`cool temperature (${weather.temperature}°C)`);
    } else {
      reasons.push(`warm temperature (${weather.temperature}°C)`);
    }

    // Wind analysis
    const [minWind, maxWind] = preferences.preferredWindSpeed;
    if (weather.windSpeed >= minWind && weather.windSpeed <= maxWind) {
      reasons.push(`favorable wind conditions (${weather.windSpeed} km/h)`);
    } else if (weather.windSpeed > maxWind) {
      reasons.push(`strong winds (${weather.windSpeed} km/h)`);
    } else {
      reasons.push(`calm conditions (${weather.windSpeed} km/h)`);
    }

    // Rain analysis
    if (weather.precipitation <= 0.1) {
      reasons.push("dry conditions");
    } else if (weather.precipitation <= 2 && !preferences.avoidRain) {
      reasons.push(`light rain expected (${weather.precipitation}mm)`);
    } else if (weather.precipitation > 2) {
      reasons.push(`rain expected (${weather.precipitation}mm)`);
    }

    // Time preference analysis
    const currentHour = parseInt(weather.time.split(":")[0]);
    let inPreferredTime = false;
    for (const [startHour, endHour] of preferences.preferredTimeRanges) {
      if (currentHour >= startHour && currentHour <= endHour) {
        inPreferredTime = true;
        if (startHour <= 8) {
          reasons.push("optimal morning hours");
        } else if (endHour >= 17) {
          reasons.push("optimal evening hours");
        } else {
          reasons.push("preferred time window");
        }
        break;
      }
    }

    const reasonText =
      reasons.length > 0 ? reasons.join(", ") : "basic weather conditions";
    return `Recommended due to ${reasonText}. ${
      preferences.description
    }. Confidence: ${Math.round(score)}%`;
  }

  getWeatherDescription(weather) {
    const conditions = [];

    if (weather.precipitation > 2) conditions.push("rainy");
    else if (weather.precipitation > 0) conditions.push("light rain");
    else conditions.push("dry");

    if (weather.temperature < 10) conditions.push("cold");
    else if (weather.temperature < 20) conditions.push("cool");
    else if (weather.temperature < 28) conditions.push("mild");
    else conditions.push("warm");

    return conditions.join(", ");
  }
}

// Create the MCP server
const server = new Server(
  {
    name: "optimal-time-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const weatherService = new WeatherService();

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_optimal_time",
        description:
          "Find the optimal time for outdoor activities based on weather conditions and activity requirements",
        inputSchema: {
          type: "object",
          properties: {
            location: {
              type: "string",
              description:
                "The location where the activity will take place (e.g., 'Stockholm, Sweden')",
            },
            activity: {
              type: "string",
              description:
                "The type of activity (running, cycling, hiking, swimming, fishing, photography, picnic, gardening)",
            },
          },
          required: ["location", "activity"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "get_optimal_time") {
    const { location, activity } = args;

    if (!location || !activity) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "Both location and activity are required"
      );
    }

    const result = await weatherService.getOptimalTime(location, activity);

    return {
      content: [
        {
          type: "text",
          text: `## 🌟 Optimal Time Recommendation

**📍 Location:** ${result.location}
**🎯 Activity:** ${result.activity}
**⏰ Perfect Time:** ${result.optimalTime}
**🌤️ Weather:** ${result.weatherConditions}
**✅ Confidence:** ${result.confidence}

### 💡 Why this time?
${result.reasoning}

*This recommendation is based on AI analysis of weather patterns, temperature preferences, wind conditions, and activity-specific requirements.*`,
        },
      ],
    };
  }

  throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Optimal Time MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
