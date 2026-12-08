import multer from "multer";
import env from "../config/env.js";

export const notFound = (req, res) => res.status(404).json({ message: "Route not found" });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Internal server error";

  if (err instanceof multer.MulterError) {
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Video is too large. Maximum size is ${Math.round(env.maxVideoSize / 1024 / 1024)} MB.`
        : "Invalid upload. Send a single file in the 'video' field.";
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(" ");
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID.";
  } else if (err.code === 11000) {
    status = 409;
    message = "An account with this email already exists.";
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? "Something went wrong on our side." : message });
};
