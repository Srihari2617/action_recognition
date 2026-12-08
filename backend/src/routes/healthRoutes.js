import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

// readyState 1 means connected
router.get("/", (req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

export default router;
