/**
 * Success Response
 */
const successResponse = (message, data = null, statusCode = 200) => {
  return {
    success: true,
    message,
    data,
    statusCode,
    timestamp: new Date().toISOString()
  };
};

/**
 * Error Response
 */
const errorResponse = (message, error = null, statusCode = 500) => {
  return {
    success: false,
    message,
    error,
    statusCode,
    timestamp: new Date().toISOString()
  };
};

/**
 * Async error handler wrapper
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next))
      .catch(next);
  };
};

/**
 * Send email (placeholder for future implementation)
 */
const sendEmail = async (to, subject, text) => {
  // Implement email sending logic here
  console.log(`Email sent to ${to}: ${subject}`);
  return true;
};

module.exports = {
  successResponse,
  errorResponse,
  asyncHandler,
  sendEmail
};