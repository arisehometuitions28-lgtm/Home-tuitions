import { config } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const isProd = config.nodeEnv === 'production';

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((val) => val.message);
    const msg = messages.join(', ');
    return res.status(400).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle Prisma Duplicate Key Error (Unique Constraint Violation)
  if (err.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target || 'field';
    const msg = `An account or record with that ${target} already exists.`;
    return res.status(409).json({
      success: false,
      message: msg,
      error: msg,
      field: target
    });
  }

  // Handle Prisma Record Not Found Error
  if (err.code === 'P2025') {
    const msg = err.meta?.cause || 'The requested record was not found.';
    return res.status(404).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle Prisma Foreign Key Constraint Error
  if (err.code === 'P2003') {
    const msg = `Foreign key constraint failed on ${err.meta?.field_name || 'relation'}.`;
    return res.status(400).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle Prisma Connection Unreachable Error
  if (err.code === 'P1001' || err.code === 'P1002' || err.code === 'P1003') {
    const msg = 'Database service is currently unreachable. Please verify database connection.';
    return res.status(503).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const msg = `An account or record with that ${field} already exists.`;
    return res.status(409).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    const msg = `Invalid resource identifier: ${err.value}`;
    return res.status(400).json({
      success: false,
      message: msg,
      error: msg
    });
  }

  // Handle JWT Errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
      error: 'Invalid or expired session token. Please log in again.'
    });
  }

  let errorMsg = err.message || 'Internal server error occurred.';

  // In production, mask unhandled 500 server errors
  if (isProd && statusCode === 500 && !err.isOperational) {
    errorMsg = 'An internal server error occurred. Please try again later.';
  }

  // Redact potential tokens or bot secrets from any error message
  errorMsg = String(errorMsg)
    .replace(/bot[0-9a-zA-Z:_-]+/gi, 'bot[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/gi, '$1[REDACTED]')
    .replace(/(token=)[^\s&]+/gi, '$1[REDACTED]');

  const response = {
    success: false,
    message: errorMsg,
    error: errorMsg
  };

  // Only expose stack traces in local development
  if (!isProd) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

export default errorHandler;
