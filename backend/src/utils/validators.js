import ApiError from "./ApiError.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60) {
    throw new ApiError(400, "Name must be between 2 and 60 characters.");
  }
  return name.trim();
}

export function validateEmail(email) {
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    throw new ApiError(400, "Please enter a valid email address.");
  }
  return email.trim().toLowerCase();
}

export function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    // bcrypt only uses the first 72 bytes, so cap the length
    throw new ApiError(400, "Password must be between 8 and 72 characters.");
  }
  return password;
}

// Escape user input before using it inside a RegExp (prevents regex injection)
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
