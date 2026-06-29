import mongoose from "mongoose";

let isConnected = false;

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn("⚠️  No MONGO_URI environment variable found.");
    console.warn("ℹ️  Running in mock/in-memory mode for data persistence. Connect a real MongoDB database via MONGO_URI to save data permanently.");
    return false;
  }

  try {
    // Set connection options
    mongoose.set("strictQuery", true);
    await mongoose.connect(mongoUri);
    isConnected = true;
    console.log("✅ Successfully connected to MongoDB via Mongoose.");
    return true;
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error);
    console.warn("ℹ️  Falling back to mock/in-memory mode for sensor history so the application remains functional.");
    return false;
  }
}

export function getIsConnected() {
  return isConnected;
}
