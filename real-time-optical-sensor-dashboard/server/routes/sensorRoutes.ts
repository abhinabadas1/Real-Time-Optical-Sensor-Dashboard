import { Router, Request, Response } from "express";
import { SensorData } from "../models/SensorData.js";
import { getIsConnected } from "../config/db.js";
import { mockHistoryCache } from "../sensorSimulation.js";

const router = Router();

/**
 * GET /api/sensor/history
 * Accepts a query parameter limit (defaulting to 50) and returns the most recent historical data points.
 */
router.get("/history", async (req: Request, res: Response) => {
  try {
    const limitParam = parseInt(req.query.limit as string);
    const limit = isNaN(limitParam) || limitParam <= 0 ? 50 : limitParam;

    if (getIsConnected()) {
      // Fetch from real MongoDB database
      const readings = await SensorData.find()
        .sort({ timestamp: -1 })
        .limit(limit);
      
      res.json(readings);
    } else {
      // Fetch from in-memory fallback cache
      const readings = mockHistoryCache.slice(0, limit);
      res.json(readings);
    }
  } catch (error: any) {
    console.error("❌ Error fetching sensor history:", error);
    res.status(500).json({
      success: false,
      message: "Server error while retrieving sensor history",
      error: error.message,
    });
  }
});

/**
 * GET /api/sensor/status
 * Helper endpoint to retrieve database connectivity status and details.
 */
router.get("/status", (req: Request, res: Response) => {
  res.json({
    connectedToDatabase: getIsConnected(),
    sensorID: "OPT-LASER-001",
    readingType: "intensity",
    unit: "mW",
    baseline: 50.0,
    thresholds: {
      criticalMin: 42.0,
      criticalMax: 58.0,
    }
  });
});

export default router;
