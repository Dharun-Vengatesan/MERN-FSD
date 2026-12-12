const userServices = require("../service/userServices");

function asyncHandler(handler) {
  return function(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

exports.addUser = asyncHandler(async function(req, res) {
  const user = await userServices.addUser(req.body || {});
  return res.status(201).json({
    success: true,
    message: "User created successfully",
    data: user
  });
});

exports.getAllUsers = asyncHandler(async function(req, res) {
  const users = await userServices.getAllUsers();
  return res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

exports.getAUser = asyncHandler(async function(req, res) {
  const user = await userServices.getAUser(req.params.id);
  return res.status(200).json({ success: true, data: user });
});

exports.updateUser = asyncHandler(async function(req, res) {
  const user = await userServices.updateUser(req.params.id, req.body);
  return res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: user
  });
});

exports.deleteUser = asyncHandler(async function(req, res) {
  await userServices.deleteUser(req.params.id);
  return res.status(200).json({
    success: true,
    message: "User deleted successfully"
  });
});
