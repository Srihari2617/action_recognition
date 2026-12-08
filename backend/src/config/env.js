import dotenv from "dotenv";

dotenv.config();

// Central place for configuration so no other file reads process.env directly.
const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:8000",
  maxVideoSize: Number(process.env.MAX_VIDEO_SIZE) || 100 * 1024 * 1024,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
};

// Fail fast on missing secrets instead of failing later in confusing ways.
for (const key of ["mongoUri", "jwtSecret"]) {
  if (!env[key]) {
    console.error(`Missing required environment variable for "${key}". Check backend/.env`);
    process.exit(1);
  }
}

export default env;
