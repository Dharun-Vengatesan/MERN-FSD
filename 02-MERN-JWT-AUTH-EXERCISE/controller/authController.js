const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

function asyncHandler(handler) {
  return function(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function publicUser(user) {
  const data = user.toObject();
  delete data.password;
  return data;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/"
  };
}

exports.register = asyncHandler(async function(req, res) {
  const user = await authServices.registerUser(req.body || {});
  return res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: publicUser(user)
  });
});

exports.login = asyncHandler(async function(req, res) {
  const body = req.body || {};
  if (typeof body.email !== "string" || !body.email.trim() ||
      typeof body.password !== "string" || !body.password) {
    const error = new Error("Email and password are required");
    error.status = 400;
    throw error;
  }

  const user = await authServices.loginUser(body.email, body.password);
  const token = generateToken(user._id);
  const expiry = generateToken.getTokenExpiry();
  return res.cookie("token", token, {
    ...cookieOptions(),
    maxAge: expiry.maxAge
  }).status(200).json({
    success: true,
    message: "Login successful",
    data: publicUser(user)
  });
});

exports.logout = function(req, res) {
  return res.clearCookie("token", cookieOptions()).status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

exports.me = function(req, res) {
  return res.status(200).json({
    success: true,
    data: publicUser(req.user)
  });
};
