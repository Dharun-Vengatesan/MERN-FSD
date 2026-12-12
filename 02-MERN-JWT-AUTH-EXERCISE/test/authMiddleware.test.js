const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const {
  authorizeRoles,
  ownProfileOrAdmin,
  protect
} = require("../middleware/authMiddleware");

function runMiddleware(middleware, req) {
  return new Promise(function(resolve) {
    middleware(req, {}, function(error) {
      resolve(error || null);
    });
  });
}

test("protect distinguishes malformed and expired cookie tokens", async function() {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "middleware-test-secret";
  try {
    const invalid = await runMiddleware(protect, {
      cookies: { token: "not-a-jwt" }
    });
    assert.equal(invalid.status, 401);
    assert.equal(invalid.message, "Invalid token");

    const expiredToken = jwt.sign(
      { id: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET,
      { expiresIn: "-1s" }
    );
    const expired = await runMiddleware(protect, {
      cookies: { token: expiredToken }
    });
    assert.equal(expired.status, 401);
    assert.equal(expired.message, "Token expired, please login again");
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("role and ownership middleware return the specified access errors", async function() {
  const roleError = await runMiddleware(authorizeRoles("ADMIN"), {
    user: { role: "USER" }
  });
  assert.equal(roleError.status, 403);
  assert.equal(roleError.message, "Access denied: ADMIN role required");

  const ownProfileError = await runMiddleware(ownProfileOrAdmin, {
    user: { _id: "507f1f77bcf86cd799439011", role: "USER" },
    params: { id: "507f1f77bcf86cd799439012" }
  });
  assert.equal(ownProfileError.status, 403);
  assert.equal(
    ownProfileError.message,
    "Access denied: you can only access your own profile"
  );
});
