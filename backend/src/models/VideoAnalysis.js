import mongoose from "mongoose";

export const STATUSES = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

const predictionSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
  },
  { _id: false }
);

const videoAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalFilename: { type: String, required: true, trim: true },
    videoPath: { type: String, required: true }, // file name inside backend/uploads
    fileSize: { type: Number, required: true, min: 0 },
    duration: { type: Number, default: null }, // seconds, reported by the AI service
    status: { type: String, enum: STATUSES, default: "PENDING" },
    predictions: { type: [predictionSchema], default: [] },
    topAction: { type: String, default: null },
    processingTime: { type: Number, default: null }, // seconds
    errorMessage: { type: String, default: null },
  },
  { timestamps: true }
);

// History list (newest first) and dashboard aggregations are both per user
videoAnalysisSchema.index({ userId: 1, createdAt: -1 });
videoAnalysisSchema.index({ userId: 1, status: 1, topAction: 1 });

export default mongoose.model("VideoAnalysis", videoAnalysisSchema);
