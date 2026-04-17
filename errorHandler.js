/**
 * errorHandler.js — Central Express error-handling middleware
 * Catches errors thrown by route handlers and returns a consistent JSON response.
 */

/**
 * @param {Error}    err
 * @param {Request}  req
 * @param {Response} res
 * @param {Function} next
 */
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message    = err.message    || "Internal Server Error";

  console.error(`[${new Date().toISOString()}] ERROR ${statusCode}: ${message}`);

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}

module.exports = errorHandler;
