const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const { pgPool } = require("./db");

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

// Test PostgreSQL connection
pgPool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to PostgreSQL:", err.stack);
  } else {
    console.log("✓ Connected to PostgreSQL sandbox database");
    release();
  }
});

// MongoDB Connection (Persistence Database)
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✓ Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Import routes
const assignmentRoutes = require("./routes/assignments");
const queryRoutes = require("./routes/queries");
const hintRoutes = require("./routes/hints");
const userRoutes = require("./routes/users");

// Use routes
app.use("/api/assignments", assignmentRoutes);
app.use("/api/queries", queryRoutes);
app.use("/api/hints", hintRoutes);
app.use("/api/users", userRoutes);



// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on port ${PORT}`);
  console.log(`📍 API: http://localhost:${PORT}`);
  console.log(
    `🌐 Frontend: ${process.env.FRONTEND_URL || "http://localhost:3000"}\n`,
  );
});

// Export for use in other files
module.exports = { pgPool };
