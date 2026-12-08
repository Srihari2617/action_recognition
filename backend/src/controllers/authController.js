import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";
import { validateEmail, validateName, validatePassword } from "../utils/validators.js";

export const register = asyncHandler(async (req, res) => {
  const name = validateName(req.body.name);
  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);

  if (await User.exists({ email })) throw new ApiError(409, "An account with this email already exists.");

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: user.toSafeObject() });
});

export const login = asyncHandler(async (req, res) => {
  const email = validateEmail(req.body.email);
  const password = req.body.password;
  if (typeof password !== "string" || !password) throw new ApiError(400, "Password is required.");

  const user = await User.findOne({ email }).select("+password");
  // Same message for unknown email and wrong password so accounts cannot be enumerated
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, "Invalid email or password.");

  res.json({ token: signToken(user._id), user: user.toSafeObject() });
});

export const me = (req, res) => res.json({ user: req.user.toSafeObject() });
