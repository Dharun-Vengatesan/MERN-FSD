const jwt = require("jsonwebtoken");

const unitsInSeconds = {
  s: 1,
  m: 60,
  h: 60 * 60,
  d: 24 * 60 * 60
};

function getTokenExpiry() {
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  if (!match) {
    throw new Error("JWT_EXPIRES_IN must be a duration such as 10s, 15m, 2h, or 1d");
  }
  return {
    expiresIn: expiresIn,
    maxAge: Number(match[1]) * unitsInSeconds[match[2]] * 1000
  };
}

function generateToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  const expiry = getTokenExpiry();
  return jwt.sign(
    { id: String(userId) },
    process.env.JWT_SECRET,
    { expiresIn: expiry.expiresIn }
  );
}

generateToken.getTokenExpiry = getTokenExpiry;

module.exports = generateToken;
