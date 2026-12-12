function errorMiddleware(error, req, res, next) {
  let status = error.status || 500;
  let message = error.message || "Internal server error";
  let errors = error.errors;

  if (error.code === 11000) {
    status = 409;
    message = "Email already exists";
    errors = undefined;
  } else if (error.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(error.errors).map(function(item) {
      return item.message;
    });
  } else if (error.name === "CastError") {
    status = 400;
    message = "Invalid user id";
    errors = undefined;
  } else if (error.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
    errors = undefined;
  } else if (error.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired, please login again";
    errors = undefined;
  } else if (status === 500) {
    message = "Internal server error";
    errors = undefined;
    console.error(error);
  }

  const response = { success: false, message: message };
  if (errors) response.errors = errors;
  return res.status(status).json(response);
}

module.exports = errorMiddleware;
