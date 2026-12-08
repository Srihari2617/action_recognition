import fs from "fs";
import axios from "axios";
import FormData from "form-data";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

// Sends the video to the FastAPI service. Kept in its own module so synchronous calls
// can later be swapped for a queue (BullMQ etc.) without touching controllers.
export async function runInference(filePath, originalName) {
  const form = new FormData();
  form.append("file", fs.createReadStream(filePath), { filename: originalName, contentType: "video/mp4" });

  try {
    const { data } = await axios.post(`${env.aiServiceUrl}/predict`, form, {
      headers: form.getHeaders(),
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 10 * 60 * 1000, // CPU inference can be slow
    });
    return data;
  } catch (err) {
    if (err.response) {
      const detail = err.response.data?.detail;
      const message = typeof detail === "string" ? detail : "The AI service could not process this video.";
      // 4xx = problem with the video; anything else = AI service failure
      throw new ApiError(err.response.status < 500 ? 422 : 502, message);
    }
    if (err.code === "ECONNREFUSED" || err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
      throw new ApiError(503, "The AI service is unavailable or timed out. Please try again shortly.");
    }
    throw new ApiError(502, "Unexpected error while contacting the AI service.");
  }
}
