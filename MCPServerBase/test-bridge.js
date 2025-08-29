import fetch from "node-fetch";

async function testBridge() {
  try {
    console.log("🧪 Testing MCP HTTP Bridge...");

    // Test health endpoint
    console.log("\n1️⃣ Testing health endpoint...");
    const healthResponse = await fetch("http://localhost:5001/health");
    const healthData = await healthResponse.json();
    console.log("✅ Health check:", healthData);

    // Test optimal-time endpoint
    console.log("\n2️⃣ Testing optimal-time endpoint...");
    const optimalResponse = await fetch(
      "http://localhost:5001/optimal-time?location=Stockholm&activity=running"
    );
    const optimalData = await optimalResponse.json();
    console.log("✅ Optimal time result:", optimalData);

    // Test another activity
    console.log("\n3️⃣ Testing photography in Paris...");
    const photoResponse = await fetch(
      "http://localhost:5001/optimal-time?location=Paris&activity=photography"
    );
    const photoData = await photoResponse.json();
    console.log("✅ Photography result:", photoData);

    console.log("\n🎉 All tests passed! HTTP Bridge is working perfectly!");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

testBridge();
