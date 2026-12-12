const mongoose = require("mongoose");
const User = require("../model/userSchema");

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validId(id) {
  return mongoose.isValidObjectId(id);
}

async function getAllUsers() {
  return User.find().select("-password").exec();
}

async function getUserById(id) {
  if (!validId(id)) throw httpError(400, "Invalid user id");
  const user = await User.findById(id).select("-password").exec();
  if (!user) throw httpError(404, "User not found");
  return user;
}

async function updateUser(id, updates) {
  if (!validId(id)) throw httpError(400, "Invalid user id");
  const allowedFields = ["name", "email", "password", "age", "role"];
  const fields = Object.keys(updates);

  if (!fields.length) throw httpError(400, "No fields provided to update");
  if (fields.some(function(field) { return !allowedFields.includes(field); })) {
    const error = httpError(400, "Validation failed");
    error.errors = ["Only name, email, password, age, and role can be updated"];
    throw error;
  }

  const user = await User.findById(id).select("+password").exec();
  if (!user) throw httpError(404, "User not found");
  fields.forEach(function(field) {
    user.set(field, updates[field]);
  });
  await user.save();
  return user;
}

async function deleteUser(id) {
  if (!validId(id)) throw httpError(400, "Invalid user id");
  const user = await User.findByIdAndDelete(id).exec();
  if (!user) throw httpError(404, "User not found");
}

module.exports = {
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser
};
