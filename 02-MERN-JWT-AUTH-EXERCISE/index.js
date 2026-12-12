require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoute");
const userRoutes = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());

app.get("/health", function(req, res) {
  return res.status(200).json({
    status: "OK",
    message: "Server is running"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use(function(req, res) {
  return res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use(errorMiddleware);

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  await connectDB();
  return app.listen(port, function() {
    console.log("Server running on port " + port);
  });
}

if (require.main === module) {
  startServer().catch(function(error) {
    console.error("Server startup failed: " + error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
