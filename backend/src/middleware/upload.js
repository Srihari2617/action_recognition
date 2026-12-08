import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

export const UPLOAD_DIR = path.resolve("uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // Random name: never trust the client's filename for the path on disk
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}.mp4`),
});

const fileFilter = (req, file, cb) => {
  const isMp4 = file.mimetype === "video/mp4" && path.extname(file.originalname).toLowerCase() === ".mp4";
  cb(isMp4 ? null : new ApiError(415, "Only MP4 videos are supported."), isMp4);
};

export const uploadVideo = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxVideoSize, files: 1 },
}).single("video");

// MP4 files carry the "ftyp" marker at bytes 4-8. Checks the real content, not just the name.
export function hasMp4Signature(filePath) {
  const fd = fs.openSync(filePath, "r");
  const buf = Buffer.alloc(8);
  fs.readSync(fd, buf, 0, 8, 0);
  fs.closeSync(fd);
  return buf.toString("ascii", 4, 8) === "ftyp";
}
