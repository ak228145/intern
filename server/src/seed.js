import "dotenv/config";
import mongoose from "mongoose";
import Session from "./models/Session.js";

await mongoose.connect(process.env.MONGODB_URI);
await Session.deleteMany({});
const now = new Date();
const rows = [
  ["JavaScript Study Circle", "JavaScript", "Practice fundamentals, arrays and async JavaScript.", "Aarav", 2, 90, 6, "Library room 2"],
  ["DSA: Arrays and Strings", "Data Structures", "Solve beginner-friendly array and string problems.", "Meera", 1, 60, 5, "Online"],
  ["React Components Workshop", "React", "Build reusable components and understand props and state.", "Rohan", 3, 90, 8, "Lab 1"],
  ["MongoDB Basics", "Database", "Learn collections, documents and simple queries.", "Sara", 4, 60, 4, "Online"]
];
await Session.insertMany(rows.map(([title, topic, description, hostName, day, durationMinutes, capacity, location]) => ({
  title, topic, description, hostName,
  startsAt: new Date(now.getTime() + day * 86400000),
  durationMinutes, capacity, bookedCount: 0, location
})));
console.log("Seeded 4 demonstration sessions. Replace these with supplied sessions.csv data when available.");
await mongoose.disconnect();
