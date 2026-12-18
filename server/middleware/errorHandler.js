const AppError = require('../utils/AppError');

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
    code: 'NOT_FOUND',
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err instanceof AppError || status < 500 ? err.message : 'Internal server error.';
  let code = err.code;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body contains invalid JSON.';
    code = 'INVALID_JSON';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
    code = 'PAYLOAD_TOO_LARGE';
  }

  if (status >= 500) console.error(err instanceof AppError ? `${err.code}: ${err.message}` : err);
  res.status(status).json({ success: false, message, code });
};

module.exports = { notFound, errorHandler };
