const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../model/userSchema");

test("user schema validates required fields, password policy, and role", async function() {
  const user = new User({
    name: " ",
    email: "invalid",
    password: "weak",
    age: 17,
    role: "MANAGER"
  });
  await assert.rejects(user.validate(), function(error) {
    assert.ok(error.errors.name);
    assert.ok(error.errors.email);
    assert.ok(error.errors.password);
    assert.ok(error.errors.age);
    assert.ok(error.errors.role);
    return true;
  });
});

test("user schema defaults role, timestamps, and hides password from queries", function() {
  const user = new User({
    name: "Example User",
    email: "example@example.com",
    password: "Secure@123",
    age: 18
  });

  assert.equal(user.role, "USER");
  assert.equal(User.schema.path("password").options.select, false);
  assert.equal(User.schema.options.timestamps, true);
});
