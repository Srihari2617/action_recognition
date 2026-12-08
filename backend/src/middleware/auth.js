import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyToken } from "../utils/token.js";

// Reads "Authorization: Bearer <token>". With allowQueryToken, ?token= is also accepted.
// That option exists only for the video file route, because <video src> cannot send headers.
export const protect = ({ allowQueryToken = false } = {}) =>
  asyncHandler(async (req, res, next) => {
    const header = req.headers.authorization;
    let token = header?.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token && allowQueryToken && typeof req.query.token === "string") token = req.query.token;
    if (!token) throw new ApiError(401, "Authentication required.");

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, "Your session has expired. Please log in again.");
    }

    const user = await User.findById(payload.id);
    if (!user) throw new ApiError(401, "Account no longer exists.");
    req.user = user;
    next();
  });
