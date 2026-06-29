import mongoose, { Schema, Document } from "mongoose";

export interface ISensorData extends Document {
  sensorID: string;
  readingType: string;
  value: number;
  unit: string;
  timestamp: Date;
}

const SensorDataSchema: Schema = new Schema(
  {
    sensorID: {
      type: String,
      required: true,
      default: "OPT-LASER-001",
    },
    readingType: {
      type: String,
      required: true,
      default: "intensity",
    },
    value: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
      default: "mW",
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: false, // We supply timestamp explicitly
  }
);

// Prevent compiling model multiple times
export const SensorData = mongoose.models.SensorData || mongoose.model<ISensorData>("SensorData", SensorDataSchema);
