const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const generateToken = require("../utils/generateToken");

test("generated token contains the user id and honors the configured expiry", function() {
  const previousSecret = process.env.JWT_SECRET;
  const previousExpiry = process.env.JWT_EXPIRES_IN;
  process.env.JWT_SECRET = "test-secret-value";
  process.env.JWT_EXPIRES_IN = "10s";

  try {
    const token = generateToken("507f1f77bcf86cd799439011");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    assert.equal(payload.id, "507f1f77bcf86cd799439011");
    assert.equal(payload.exp - payload.iat, 10);
    assert.equal(generateToken.getTokenExpiry().maxAge, 10000);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
    if (previousExpiry === undefined) delete process.env.JWT_EXPIRES_IN;
    else process.env.JWT_EXPIRES_IN = previousExpiry;
  }
});
