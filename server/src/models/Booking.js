import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true },
  attendeeName: { type: String, required: true, trim: true, maxlength: 80 },
  attendeeEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" }
}, { timestamps: true });

bookingSchema.index({ session: 1, attendeeEmail: 1 }, { unique: true });
export default mongoose.model("Booking", bookingSchema);
