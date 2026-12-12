const test = require("node:test");
const assert = require("node:assert/strict");
const { validatePassword } = require("../service/userServices");

test("validatePassword accepts a strong password", function() {
  assert.deepEqual(validatePassword("Secure@123"), []);
});

test("validatePassword reports each weak-password rule", function() {
  assert.deepEqual(validatePassword("abc"), [
    "Password must be at least 8 characters",
    "Password must contain an uppercase letter",
    "Password must contain a special character"
  ]);
});
