// ─────────────────────────────────────────────
//  Request Logger Middleware
// ─────────────────────────────────────────────
const requestLogger = (req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}]  ${req.method}  ${req.originalUrl}`);
  next();
};

// ─────────────────────────────────────────────
//  404 – Route Not Found Handler
// ─────────────────────────────────────────────
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.status = 404;
  next(error);
};

// ─────────────────────────────────────────────
//  Global Error Handler
// ─────────────────────────────────────────────
const errorHandler = (err, req, res, next) => {
  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: "Validation Error",
      messages,
    });
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: "Invalid ID format",
      message: `The provided ID is not a valid MongoDB ObjectId`,
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: "Duplicate Entry",
      message: "A record with that value already exists",
    });
  }

  // Default / generic errors
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
};

module.exports = { requestLogger, notFound, errorHandler };
