const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

function asyncHandler(handler) {
  return function(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function authError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

const protect = asyncHandler(async function(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) throw authError(401, "Not authorized, please login");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw authError(401, "Token expired, please login again");
    }
    throw authError(401, "Invalid token");
  }

  if (!payload || typeof payload.id !== "string") {
    throw authError(401, "Invalid token");
  }

  const user = await User.findById(payload.id).exec();
  if (!user) throw authError(401, "User no longer exists");
  req.user = user;
  return next();
});

function authorizeRoles() {
  const roles = Array.from(arguments);
  return function(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(authError(403, "Access denied: ADMIN role required"));
    }
    return next();
  };
}

function ownProfileOrAdmin(req, res, next) {
  if (req.user && req.user.role === "ADMIN") return next();
  if (req.user && String(req.user._id) === String(req.params.id)) return next();
  return next(authError(403, "Access denied: you can only access your own profile"));
}

module.exports = { authorizeRoles, ownProfileOrAdmin, protect };
