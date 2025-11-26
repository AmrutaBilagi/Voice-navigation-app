const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// ===== CONNECT MONGODB =====
mongoose
  .connect("mongodb://localhost:27017/voiceNav", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ===== SCHEMA =====
const SearchSchema = new mongoose.Schema({
  location: String,
  date: { type: Date, default: Date.now },
});

const Search = mongoose.model("Search", SearchSchema);

// ===== STORE SEARCH =====
app.post("/search", async (req, res) => {
  const { location } = req.body;

  const entry = new Search({ location });
  await entry.save();

  res.json({ message: "Saved successfully", location });
});

// ===== GET HISTORY =====
app.get("/history", async (req, res) => {
  const data = await Search.find().sort({ date: -1 });
  res.json(data);
});

app.listen(5000, () => console.log("Server running on port 5000"));
