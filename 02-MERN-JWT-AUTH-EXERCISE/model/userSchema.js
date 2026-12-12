const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,}$/;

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
    select: false,
    validate: {
      validator: function(value) {
        return !this.isModified("password") || passwordPattern.test(value);
      },
      message: "Password must be at least 8 characters and contain uppercase, lowercase, and special characters"
    }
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

userSchema.pre("save", async function() {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
