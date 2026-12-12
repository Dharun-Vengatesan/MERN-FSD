const mongoose = require("mongoose");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    validate: {
      validator: function(value) {
        return typeof value === "string" && value.trim().length > 0;
      },
      message: "Name is required"
    }
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    lowercase: true,
    unique: true,
    match: [emailPattern, "A valid email address is required"]
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    select: false
  },
  age: {
    type: Number,
    required: [true, "Age is required"],
    min: [18, "Age must be 18 or above"]
  },
  role: {
    type: String,
    enum: {
      values: ["USER", "ADMIN"],
      message: "Role must be either USER or ADMIN"
    },
    default: "USER"
  }
}, {
  timestamps: true,
  versionKey: false
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
