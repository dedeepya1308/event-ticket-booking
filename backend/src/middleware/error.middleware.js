
const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error(err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }

  return res.status(statusCode).json({
    message: err.message || "Request failed",
  });
};

module.exports = errorMiddleware;
