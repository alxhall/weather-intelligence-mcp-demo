import express from "express";
import cors from "cors";

// Simple WeatherService class
class WeatherService {
  constructor() {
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
    };
  }

  async getOptimalTime(location, activity) {
    const preferences =
      this.activityPreferences[activity.toLowerCase()] ||
      this.getDefaultPreferences();

    // Simple simulation
    const hours = [6, 7, 8, 17, 18, 19, 20];
    const optimalHour = hours[Math.floor(Math.random() * hours.length)];
    const minutes = Math.floor(Math.random() * 60);
    const optimalTime = `${optimalHour.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;

    const temp = 15 + Math.random() * 10;
    const wind = 10 + Math.random() * 10;

    return {
      optimalTime,
      reasoning: `Recommended due to ideal temperature (${temp.toFixed(
        1
      )}°C), favorable wind conditions (${wind.toFixed(
        0
      )} km/h), dry conditions. ${preferences.description}. Confidence: 85%`,
      weatherConditions: "mild, dry",
      confidence: "High",
      location,
      activity,
    };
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
}

// Create Express app
const app = express();
app.use(cors());
app.use(express.json());

const weatherService = new WeatherService();

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", service: "optimal-time-http-bridge" });
});

// Main endpoint
app.get("/optimal-time", async (req, res) => {
  try {
    const { location, activity } = req.query;

    if (!location || !activity) {
      return res.status(400).json({
        error: "Both location and activity parameters are required",
      });
    }

    console.log(`🔍 Processing: ${activity} in ${location}`);

    const result = await weatherService.getOptimalTime(location, activity);

    console.log(
      `✅ Recommendation: ${result.optimalTime} (${result.confidence})`
    );

    res.json(result);
  } catch (error) {
    console.error(`❌ Error:`, error);
    res.status(500).json({
      error: "Failed to generate recommendation",
      details: error.message,
    });
  }
});

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log("🌉 MCP HTTP Bridge");
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log("📡 Endpoints available:");
  console.log(`   GET /optimal-time?location=<location>&activity=<activity>`);
  console.log(`   GET /health`);
  console.log("");
  console.log("💡 Press Ctrl+C twice to shut down gracefully");
});

// More robust shutdown handling
let shutdownInProgress = false;
let signalCount = 0;

process.on("SIGINT", () => {
  signalCount++;

  if (signalCount === 1) {
    console.log(
      "\n⚠️  Received shutdown signal. Press Ctrl+C again to confirm shutdown."
    );
    console.log("   (Server continues running for incoming requests)");
    return;
  }

  if (shutdownInProgress) return;
  shutdownInProgress = true;

  console.log("\n🛑 Shutting down gracefully...");
  server.close(() => {
    console.log("✅ Server shutdown complete");
    process.exit(0);
  });
});

// Reset signal count after 3 seconds if no second signal
setInterval(() => {
  if (signalCount === 1) {
    signalCount = 0;
    console.log("🔄 Shutdown cancelled - server continues running");
  }
}, 3000);
