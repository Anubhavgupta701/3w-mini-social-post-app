require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");

const app = express();

// Allow the frontend origin (Vercel URL in production, localhost in dev).
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Health check — handy to confirm the Render deployment is awake.
app.get("/", (req, res) => {
  res.json({ message: "Mini Social Post App API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// 404 for unknown API routes.
app.use((req, res) => res.status(404).json({ message: "Route not found." }));

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start listening.
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
