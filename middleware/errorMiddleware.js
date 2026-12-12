function errorMiddleware(error, req, res, next) {
  if (error && error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists"
    });
  }

  if (error && error.name === "ValidationError") {
    const errors = Object.values(error.errors).map(function(validationError) {
      return validationError.message;
    });
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors
    });
  }

  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body"
    });
  }

  const status = error && error.status ? error.status : 500;
  const response = {
    success: false,
    message: status === 500 ? "Internal server error" : error.message
  };
  if (error && error.errors) response.errors = error.errors;

  if (status === 500) console.error(error);
  return res.status(status).json(response);
}

module.exports = errorMiddleware;
