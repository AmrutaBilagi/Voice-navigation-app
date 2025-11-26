import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express(); // ← Must create app BEFORE using it

// Middleware
app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🚀 MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// Simple routes
app.post("/search", async (req, res) => {
  try {
    const { query } = req.body;
    const search = await Search.create({ query });
    res.json({ message: "Search saved", search });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/history", async (req, res) => {
  try {
    const history = await Search.find().sort({ createdAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Define schema and model


const searchSchema = new mongoose.Schema(
  {
    query: { type: String, required: true },
  },
  { timestamps: true }
);

const Search = mongoose.model("Search", searchSchema);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
