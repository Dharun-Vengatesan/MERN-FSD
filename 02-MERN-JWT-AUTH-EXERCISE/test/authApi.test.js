const test = require("node:test");
const assert = require("node:assert/strict");
const { app } = require("../index");

test("public health, unknown routes, and absent POST /api/users follow the contract", async function(t) {
  const server = app.listen(0);
  t.after(function() { server.close(); });
  await new Promise(function(resolve) { server.once("listening", resolve); });
  const baseUrl = "http://127.0.0.1:" + server.address().port;

  const health = await fetch(baseUrl + "/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), {
    status: "OK",
    message: "Server is running"
  });

  const postUsers = await fetch(baseUrl + "/api/users", { method: "POST" });
  assert.equal(postUsers.status, 404);
  assert.deepEqual(await postUsers.json(), {
    success: false,
    message: "Route not found"
  });

  const unknown = await fetch(baseUrl + "/abc");
  assert.equal(unknown.status, 404);
  assert.equal((await unknown.json()).message, "Route not found");
});

test("login validates required credentials and protected routes require the cookie", async function(t) {
  const server = app.listen(0);
  t.after(function() { server.close(); });
  await new Promise(function(resolve) { server.once("listening", resolve); });
  const baseUrl = "http://127.0.0.1:" + server.address().port;

  const login = await fetch(baseUrl + "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "user@example.com" })
  });
  assert.equal(login.status, 400);
  assert.equal((await login.json()).message, "Email and password are required");

  const currentUser = await fetch(baseUrl + "/api/auth/me", {
    headers: { authorization: "Bearer ignored-token" }
  });
  assert.equal(currentUser.status, 401);
  assert.equal((await currentUser.json()).message, "Not authorized, please login");
});
