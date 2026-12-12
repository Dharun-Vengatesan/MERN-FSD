const userServices = require("../service/userServices");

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

exports.getAllUsers = asyncHandler(async function(req, res) {
  const users = await userServices.getAllUsers();
  return res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    count: users.length,
    data: users.map(publicUser)
  });
});

exports.getUser = asyncHandler(async function(req, res) {
  const user = await userServices.getUserById(req.params.id);
  return res.status(200).json({
    success: true,
    message: "User fetched successfully",
    data: publicUser(user)
  });
});

exports.updateUser = asyncHandler(async function(req, res) {
  const body = req.body || {};
  if (req.user.role !== "ADMIN" &&
      Object.prototype.hasOwnProperty.call(body, "role")) {
    const error = new Error("Only ADMIN can change a role");
    error.status = 403;
    throw error;
  }

  const user = await userServices.updateUser(req.params.id, body);
  return res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: publicUser(user)
  });
});

exports.deleteUser = asyncHandler(async function(req, res) {
  await userServices.deleteUser(req.params.id);
  return res.status(200).json({
    success: true,
    message: "User deleted successfully"
  });
});
