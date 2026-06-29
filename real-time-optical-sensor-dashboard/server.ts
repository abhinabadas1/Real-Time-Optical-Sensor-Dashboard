import express from "express";
import path from "path";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { connectDB } from "./server/config/db";
import sensorRoutes from "./server/routes/sensorRoutes";
import { startSensorSimulation } from "./server/sensorSimulation";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up standard middlewares
  app.use(cors({
    origin: "*",
    credentials: true
  }));
  app.use(express.json());

  // Connect to Database
  await connectDB();

  // Create combined HTTP and WebSocket Server
  const httpServer = createHttpServer(app);

  // Initialize Socket.IO
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Log active socket connections
  io.on("connection", (socket) => {
    console.log(`🔌 Client connected to Real-Time Feed: ${socket.id}`);
    
    // Send immediate acknowledgement
    socket.emit("connection-success", {
      status: "connected",
      time: new Date().toISOString()
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected from Real-Time Feed: ${socket.id}`);
    });
  });

  // Mount API Endpoints
  app.use("/api/sensor", sensorRoutes);

  // Start background sensor simulation
  startSensorSimulation(io);

  // Integrate Vite dev middleware or serve static production build
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("🛠️  Vite Development Server mounted as Express middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("📦 Serving production-built static assets from dist/.");
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Real-Time Optical Sensor Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("💥 Server failed to start:", err);
});
