require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/health", function(req, res) {
  return res.status(200).json({
    status: "OK",
    message: "Server is running"
  });
});

app.use("/api/users", userRoutes);

app.use(function(req, res) {
  return res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use(errorMiddleware);

async function startServer() {
  await connectDB();
  return app.listen(port, function() {
    console.log("Server running on port " + port);
  });
}

if (require.main === module) {
  startServer().catch(function(error) {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
