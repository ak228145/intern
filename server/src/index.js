import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const port = Number(process.env.PORT || 5000);
if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required; copy .env.example to .env");
try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`StudySwap API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Database connection failed:", error.message);
  process.exit(1);
}
