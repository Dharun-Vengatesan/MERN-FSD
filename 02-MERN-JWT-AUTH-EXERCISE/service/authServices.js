const User = require("../model/userSchema");

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function registerUser(body) {
  const user = new User({
    name: body.name,
    email: body.email,
    password: body.password,
    age: body.age,
    role: "USER"
  });
  await user.save();
  return user;
}

async function loginUser(email, password) {
  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select("+password")
    .exec();
  if (!user) {
    throw httpError(404, "User not found with this email");
  }
  if (!await user.comparePassword(password)) {
    throw httpError(401, "Incorrect password");
  }
  return user;
}

module.exports = { loginUser, registerUser };
