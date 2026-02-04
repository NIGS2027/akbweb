export const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', {
    timestamp: new Date().toISOString(),
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Determine status code
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Handle specific error types
  if (err.name === 'ValidationError') {
    status = 400;
    message = err.message || "Validation failed";
  } else if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
    status = 401;
    message = "Unauthorized access";
  } else if (err.name === 'NotFoundError') {
    status = 404;
    message = "Resource not found";
  } else if (status === 401 && !message.includes("Unauthorized")) {
    // Don't expose internal details
    message = "Authentication failed";
  }

  // Send safe response to client
  res.status(status).json({
    success: false,
    message: message,
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
};
