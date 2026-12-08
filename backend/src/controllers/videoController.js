import fs from "fs";
import path from "path";
import VideoAnalysis from "../models/VideoAnalysis.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/validators.js";
import { runInference } from "../services/aiService.js";
import { UPLOAD_DIR, hasMp4Signature } from "../middleware/upload.js";

const removeFile = (name) => fs.promises.rm(path.join(UPLOAD_DIR, name), { force: true }).catch(() => {});

// Look up an analysis only if it belongs to the logged-in user
async function findOwned(id, userId) {
  const analysis = await VideoAnalysis.findOne({ _id: id, userId });
  if (!analysis) throw new ApiError(404, "Analysis not found.");
  return analysis;
}

export const analyzeVideo = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Please attach an MP4 video in the 'video' field.");

  const filePath = req.file.path;
  if (!hasMp4Signature(filePath)) {
    await removeFile(req.file.filename);
    throw new ApiError(400, "This file is not a valid MP4 video.");
  }

  // 1. PENDING record
  const analysis = await VideoAnalysis.create({
    userId: req.user._id,
    originalFilename: req.file.originalname,
    videoPath: req.file.filename,
    fileSize: req.file.size,
    status: "PENDING",
  });

  try {
    // 2. PROCESSING while the AI service works
    analysis.status = "PROCESSING";
    await analysis.save();

    const result = await runInference(filePath, req.file.originalname);
    if (!Array.isArray(result.predictions) || result.predictions.length === 0) {
      throw new ApiError(502, "The AI service returned no predictions.");
    }

    // 3. COMPLETED
    analysis.predictions = result.predictions;
    analysis.topAction = result.predictions[0].action;
    analysis.processingTime = result.processing_time;
    analysis.duration = result.duration;
    analysis.status = "COMPLETED";
    await analysis.save();

    res.status(201).json({ analysis });
  } catch (err) {
    // 4. FAILED: keep the record so the user can see what happened
    analysis.status = "FAILED";
    analysis.errorMessage = err.status ? err.message : "Analysis failed unexpectedly.";
    await analysis.save();
    res.status(err.status || 500).json({ message: analysis.errorMessage, analysis });
  }
});

export const listVideos = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";

  const filter = { userId: req.user._id };
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ originalFilename: re }, { topAction: re }];
  }

  const [items, total] = await Promise.all([
    VideoAnalysis.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    VideoAnalysis.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) });
});

export const getVideo = asyncHandler(async (req, res) => {
  res.json({ analysis: await findOwned(req.params.id, req.user._id) });
});

export const streamVideo = asyncHandler(async (req, res) => {
  const analysis = await findOwned(req.params.id, req.user._id);
  const filePath = path.join(UPLOAD_DIR, analysis.videoPath);
  if (!fs.existsSync(filePath)) throw new ApiError(404, "Video file not found.");
  res.sendFile(filePath, { headers: { "Content-Type": "video/mp4" } }); // supports Range requests for seeking
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const analysis = await findOwned(req.params.id, req.user._id);
  await removeFile(analysis.videoPath);
  await analysis.deleteOne();
  res.json({ message: "Analysis deleted." });
});
