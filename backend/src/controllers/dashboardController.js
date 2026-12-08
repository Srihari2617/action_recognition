import VideoAnalysis from "../models/VideoAnalysis.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const completed = { userId, status: "COMPLETED" };

  const [totalVideos, completedVideos, failedVideos, distribution, averages, recent] = await Promise.all([
    VideoAnalysis.countDocuments({ userId }),
    VideoAnalysis.countDocuments(completed),
    VideoAnalysis.countDocuments({ userId, status: "FAILED" }),
    VideoAnalysis.aggregate([
      { $match: { ...completed, topAction: { $ne: null } } },
      { $group: { _id: "$topAction", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 8 },
    ]),
    VideoAnalysis.aggregate([
      { $match: completed },
      { $group: { _id: null, avgProcessingTime: { $avg: "$processingTime" } } },
    ]),
    VideoAnalysis.find({ userId }).sort({ createdAt: -1 }).limit(5),
  ]);

  res.json({
    totalVideos,
    completedVideos,
    failedVideos,
    mostFrequentAction: distribution[0]?._id ?? null,
    avgProcessingTime: averages[0]?.avgProcessingTime ?? null,
    distribution: distribution.map((d) => ({ action: d._id, count: d.count })),
    recent,
  });
});
