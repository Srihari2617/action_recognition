import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { validateName, validatePassword } from "../utils/validators.js";

export const getProfile = (req, res) => res.json({ user: req.user.toSafeObject() });

// Updates the name, and/or the password when currentPassword + newPassword are sent
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;
  if (name === undefined && newPassword === undefined) throw new ApiError(400, "Nothing to update.");

  const user = await User.findById(req.user._id).select("+password");

  if (name !== undefined) user.name = validateName(name);

  if (newPassword !== undefined) {
    if (typeof currentPassword !== "string" || !(await user.comparePassword(currentPassword))) {
      throw new ApiError(400, "Current password is incorrect.");
    }
    user.password = validatePassword(newPassword); // hashed by the model's pre-save hook
  }

  await user.save();
  res.json({ user: user.toSafeObject(), message: "Profile updated." });
});
