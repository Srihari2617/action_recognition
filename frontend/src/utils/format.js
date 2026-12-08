export const MAX_VIDEO_MB = Number(import.meta.env.VITE_MAX_VIDEO_MB) || 100;

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined) return "-";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m > 0 ? `${m}m ${s}s` : `${seconds.toFixed(1)}s`;
}

export const formatPercent = (value) => `${(value * 100).toFixed(1)}%`;

export function formatDate(iso, withTime = true) {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
  });
}

// Returns an error message, or null when the file is acceptable
export function validateVideoFile(file) {
  if (!file) return "Please choose a video.";
  const isMp4 = file.type === "video/mp4" || file.name.toLowerCase().endsWith(".mp4");
  if (!isMp4) return "Only MP4 videos are supported.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) return `Video is larger than ${MAX_VIDEO_MB} MB.`;
  return null;
}

// Pulls a readable message out of an Axios error
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ERR_NETWORK") return "Cannot reach the server. Check that the backend is running.";
  return fallback;
}

// Below this the model is unsure; the UI says so instead of presenting it as fact
export const LOW_CONFIDENCE = 0.4;
