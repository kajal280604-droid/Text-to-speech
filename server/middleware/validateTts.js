const AppError = require('../utils/AppError');
const config = require('../utils/config');
const { isSupportedLanguage } = require('../utils/languages');

// control characters that TTS engines can choke on
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function validateTtsRequest(req, res, next) {
  if (!req.is('application/json')) {
    return next(new AppError(415, 'Content-Type must be application/json.', 'INVALID_CONTENT_TYPE'));
  }

  const { text, language, voice } = req.body || {};

  if (typeof text !== 'string' || !text.trim()) {
    return next(new AppError(400, 'Text must not be empty.', 'EMPTY_TEXT'));
  }

  const cleaned = text.replace(CONTROL_CHARS, ' ').replace(/[ \t]+/g, ' ').trim();

  if (cleaned.length > config.maxTextLength) {
    return next(new AppError(400, `Text must not exceed ${config.maxTextLength} characters.`, 'TEXT_TOO_LONG'));
  }
  if (!/[\p{L}\p{N}]/u.test(cleaned)) {
    return next(new AppError(400, 'Text must contain at least one letter or number.', 'UNSUPPORTED_TEXT'));
  }
  if (typeof language !== 'string' || !isSupportedLanguage(language)) {
    return next(new AppError(400, 'Unsupported language.', 'INVALID_LANGUAGE'));
  }
  if (voice !== undefined && (typeof voice !== 'string' || voice.length > 100)) {
    return next(new AppError(400, 'Invalid voice.', 'INVALID_VOICE'));
  }

  req.body = { text: cleaned, language, voice };
  return next();
}

module.exports = validateTtsRequest;
