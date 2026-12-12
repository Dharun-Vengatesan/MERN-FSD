const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../model/userSchema");

function createError(status, message, errors) {
  const error = new Error(message);
  error.status = status;
  if (errors) error.errors = errors;
  return error;
}

function validatePassword(password) {
  const errors = [];
  if (typeof password !== "string" || password.length < 8) {
    errors.push("Password must be at least 8 characters");
  }
  if (typeof password !== "string" || !/[A-Z]/.test(password)) {
    errors.push("Password must contain an uppercase letter");
  }
  if (typeof password !== "string" || !/[a-z]/.test(password)) {
    errors.push("Password must contain a lowercase letter");
  }
  if (typeof password !== "string" || !/[^A-Za-z0-9\s]/.test(password)) {
    errors.push("Password must contain a special character");
  }
  return errors;
}

function validateCreateBody(body) {
  const errors = [];
  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    errors.push("Name is required");
  }
  if (!body.email || typeof body.email !== "string") {
    errors.push("Email is required");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    errors.push("A valid email address is required");
  }
  if (!Object.prototype.hasOwnProperty.call(body, "password")) {
    errors.push("Password is required");
  } else {
    errors.push(...validatePassword(body.password));
  }
  if (!Object.prototype.hasOwnProperty.call(body, "age")) {
    errors.push("Age is required");
  } else if (typeof body.age !== "number" || !Number.isFinite(body.age) || body.age < 18) {
    errors.push("Age must be 18 or above");
  }
  if (body.role !== undefined && !["USER", "ADMIN"].includes(body.role)) {
    errors.push("Role must be either USER or ADMIN");
  }
  if (errors.length) throw createError(400, "Validation failed", errors);
}

function publicUser(user) {
  const result = user.toObject ? user.toObject() : { ...user };
  delete result.password;
  return result;
}

async function addUser(body) {
  validateCreateBody(body);
  const hashedPassword = await bcrypt.hash(body.password, 10);
  const user = await User.create({
    name: body.name,
    email: body.email,
    password: hashedPassword,
    age: body.age,
    role: body.role
  });
  return publicUser(user);
}

async function getAllUsers() {
  return User.find().select("-password").lean();
}

async function getAUser(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid user id");
  }
  const user = await User.findById(id).select("-password").lean();
  if (!user) throw createError(404, "User not found");
  return user;
}

async function updateUser(id, body) {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid user id");
  }
  if (!body || Object.keys(body).length === 0) {
    throw createError(400, "Validation failed", ["Request body cannot be empty"]);
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  const unknownFields = Object.keys(body).filter(function(field) {
    return !allowedFields.includes(field);
  });
  if (unknownFields.length) {
    throw createError(400, "Validation failed", ["Only name, email, password, age, and role can be updated"]);
  }

  const updates = {};
  const errors = [];

  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      errors.push("Name is required");
    } else {
      updates.name = body.name;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, "email")) {
    if (typeof body.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      errors.push("A valid email address is required");
    } else {
      updates.email = body.email;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, "password")) {
    const passwordErrors = validatePassword(body.password);
    if (passwordErrors.length) errors.push(...passwordErrors);
    else updates.password = await bcrypt.hash(body.password, 10);
  }
  if (Object.prototype.hasOwnProperty.call(body, "age")) {
    if (typeof body.age !== "number" || !Number.isFinite(body.age) || body.age < 18) {
      errors.push("Age must be 18 or above");
    } else {
      updates.age = body.age;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, "role")) {
    if (!["USER", "ADMIN"].includes(body.role)) {
      errors.push("Role must be either USER or ADMIN");
    } else {
      updates.role = body.role;
    }
  }
  if (errors.length) throw createError(400, "Validation failed", errors);

  const user = await User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true
  }).select("-password").lean();

  if (!user) throw createError(404, "User not found");
  return user;
}

async function deleteUser(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw createError(400, "Invalid user id");
  }
  const user = await User.findByIdAndDelete(id).select("-password").lean();
  if (!user) throw createError(404, "User not found");
  return true;
}

module.exports = {
  addUser,
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser,
  validatePassword
};
