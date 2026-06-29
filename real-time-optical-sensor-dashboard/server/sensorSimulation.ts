import { Server } from "socket.io";
import { SensorData } from "./models/SensorData.js";
import { getIsConnected } from "./config/db.js";

// In-memory fallback to support historical API queries if MongoDB is not connected
export const mockHistoryCache: any[] = [];
const MAX_CACHE_SIZE = 500;

let lastAnomalyTime = Date.now();
// Choose a random interval between 20 and 30 seconds for the next anomaly
let nextAnomalyInterval = 20000 + Math.random() * 10000; 
let alternateAnomalyType = false; // Toggle between drop and spike

export function startSensorSimulation(io: Server) {
  console.log("⚡ Sensor simulator background thread started (1,000ms polling rate).");

  const intervalId = setInterval(async () => {
    try {
      const now = new Date();
      let value = 50.0;
      let isAnomaly = false;

      // Check if it's time for an anomaly (between 20 and 30 seconds since last anomaly)
      if (Date.now() - lastAnomalyTime >= nextAnomalyInterval) {
        isAnomaly = true;
        lastAnomalyTime = Date.now();
        nextAnomalyInterval = 20000 + Math.random() * 10000; // Schedule next one

        if (alternateAnomalyType) {
          // Sudden drop below 40.0 mW (e.g., 34.0 mW to 38.0 mW)
          value = 34.0 + Math.random() * 4.0;
        } else {
          // Sudden spike above 62.0 mW (e.g., 63.0 mW to 67.0 mW)
          value = 63.0 + Math.random() * 4.0;
        }
        alternateAnomalyType = !alternateAnomalyType; // Toggle type
        console.log(`⚠️ Simulator triggered ANOMALY reading: ${value.toFixed(2)} mW`);
      } else {
        // Normal fluctuation: 50.0 mW +/- 5.0 mW (range: 45.0 - 55.0 mW)
        const fluctuation = (Math.random() * 10.0) - 5.0;
        value = 50.0 + fluctuation;
      }

      // Round to 2 decimal places for sensor precision
      value = Math.round(value * 100) / 100;

      const sensorReading = {
        sensorID: "OPT-LASER-001",
        readingType: "intensity",
        value: value,
        unit: "mW",
        timestamp: now,
      };

      // 1. Save to Database (or mock cache)
      let savedReading: any = { ...sensorReading };

      if (getIsConnected()) {
        try {
          const dbReading = new SensorData(sensorReading);
          savedReading = await dbReading.save();
        } catch (dbError) {
          console.error("❌ Failed to save reading to MongoDB, writing to cache instead:", dbError);
          // Append to fallback cache if DB fails mid-run
          mockHistoryCache.unshift(sensorReading);
          if (mockHistoryCache.length > MAX_CACHE_SIZE) {
            mockHistoryCache.pop();
          }
        }
      } else {
        // Fallback to in-memory history cache
        mockHistoryCache.unshift(sensorReading);
        if (mockHistoryCache.length > MAX_CACHE_SIZE) {
          mockHistoryCache.pop();
        }
      }

      // 2. Broadcast via WebSocket to all connected clients
      io.emit("new-sensor-reading", {
        ...savedReading,
        isAnomaly // Pass flag to facilitate quick frontend alert animation/logging
      });

    } catch (err) {
      console.error("❌ Error in sensor simulation loop:", err);
    }
  }, 1000);

  return () => {
    clearInterval(intervalId);
    console.log("🛑 Sensor simulator stopped.");
  };
}
