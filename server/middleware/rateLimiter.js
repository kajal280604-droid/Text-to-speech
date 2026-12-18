const { rateLimit } = require('express-rate-limit');

const onLimit = (message) => (req, res) =>
  res.status(429).json({ success: false, message, code: 'RATE_LIMITED' });

// general limit for every API route
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: onLimit('Too many requests. Please try again later.'),
});

// stricter limit for the endpoint that calls the paid TTS service
const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: onLimit('Too many speech requests. Please wait a minute and try again.'),
});

module.exports = { apiLimiter, ttsLimiter };
