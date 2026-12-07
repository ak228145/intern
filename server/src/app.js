import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Session from "./models/Session.js";
import Booking from "./models/Booking.js";
import dns from "dns";
dns.setServers(["8.8.8.8","8.8.4.4"]);

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "studyswap-api", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected", timestamp: new Date().toISOString() });
});

app.get("/api/sessions", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.topic) filter.topic = new RegExp(String(req.query.topic).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const sessions = await Session.find(filter).sort({ startsAt: 1 }).lean();
    res.json(sessions.map(s => ({ ...s, availablePlaces: Math.max(0, s.capacity - s.bookedCount) })));
  } catch (e) { next(e); }
});

app.get("/api/sessions/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid session ID" });
    const s = await Session.findById(req.params.id).lean();
    if (!s) return res.status(404).json({ error: "Session not found" });
    res.json({ ...s, availablePlaces: Math.max(0, s.capacity - s.bookedCount) });
  } catch (e) { next(e); }
});

app.post("/api/bookings", async (req, res, next) => {
  try {
    const { sessionId, attendeeName, attendeeEmail } = req.body || {};
    if (!mongoose.isValidObjectId(sessionId)) return res.status(400).json({ error: "A valid sessionId is required" });
    if (typeof attendeeName !== "string" || attendeeName.trim().length < 2 || attendeeName.trim().length > 80)
      return res.status(400).json({ error: "Name must be 2–80 characters" });
    const email = typeof attendeeEmail === "string" ? attendeeEmail.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
      return res.status(400).json({ error: "A valid email is required" });

    const session = await Session.findOneAndUpdate(
      { _id: sessionId, $expr: { $lt: ["$bookedCount", "$capacity"] } },
      { $inc: { bookedCount: 1 } }, { new: true }
    );
    if (!session) {
      const exists = await Session.exists({ _id: sessionId });
      return res.status(exists ? 409 : 404).json({ error: exists ? "Session is full" : "Session not found" });
    }
    try {
      const booking = await Booking.create({ session: sessionId, attendeeName: attendeeName.trim(), attendeeEmail: email });
      return res.status(201).json({ booking, availablePlaces: session.capacity - session.bookedCount });
    } catch (e) {
      await Session.updateOne({ _id: sessionId }, { $inc: { bookedCount: -1 } });
      if (e.code === 11000) return res.status(409).json({ error: "This email already has a booking for this session" });
      throw e;
    }
  } catch (e) { next(e); }
});

app.delete("/api/bookings/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: "Invalid booking ID" });
    const booking = await Booking.findOneAndUpdate({ _id: req.params.id, status: "confirmed" }, { status: "cancelled" }, { new: true });
    if (!booking) return res.status(404).json({ error: "Active booking not found" });
    await Session.updateOne({ _id: booking.session }, { $inc: { bookedCount: -1 } });
    res.json({ message: "Booking cancelled", booking });
  } catch (e) { next(e); }
});

app.get("/api/bookings", async (req, res, next) => {
  try {
    const email = String(req.query.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "A valid email query is required" });
    const bookings = await Booking.find({ attendeeEmail: email }).populate("session").sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) { next(e); }
});

app.use((err, _req, res, _next) => {
  console.error(JSON.stringify({ level: "error", message: err.message, time: new Date().toISOString() }));
  if (err.name === "ValidationError") return res.status(400).json({ error: "Validation failed", details: err.message });
  res.status(500).json({ error: "Internal server error" });
});

export default app;
