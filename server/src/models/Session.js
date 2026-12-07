import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  topic: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, default: "", maxlength: 500 },
  hostName: { type: String, required: true, trim: true, maxlength: 80 },
  startsAt: { type: Date, required: true },
  durationMinutes: { type: Number, required: true, min: 15, max: 240 },
  capacity: { type: Number, required: true, min: 1, max: 50 },
  bookedCount: { type: Number, default: 0, min: 0 },
  location: { type: String, default: "Online", maxlength: 100 }
}, { timestamps: true });

sessionSchema.virtual("availablePlaces").get(function () {
  return Math.max(0, this.capacity - this.bookedCount);
});

export default mongoose.model("Session", sessionSchema);
