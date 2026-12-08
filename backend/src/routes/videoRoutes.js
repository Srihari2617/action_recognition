import { Router } from "express";
import { analyzeVideo, deleteVideo, getVideo, listVideos, streamVideo } from "../controllers/videoController.js";
import { protect } from "../middleware/auth.js";
import { uploadVideo } from "../middleware/upload.js";

const router = Router();

// The file route is registered first and alone accepts ?token= (for <video src>)
router.get("/:id/file", protect({ allowQueryToken: true }), streamVideo);

router.use(protect());
router.post("/analyze", uploadVideo, analyzeVideo);
router.get("/", listVideos);
router.get("/:id", getVideo);
router.delete("/:id", deleteVideo);

export default router;
