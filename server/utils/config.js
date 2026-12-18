const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? fallback : n;
};

module.exports = {
  port: toInt(process.env.PORT, 5000),
  isProduction: process.env.NODE_ENV === 'production',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim()),
  provider: (process.env.TTS_PROVIDER || 'google').toLowerCase(),
  apiKey: process.env.TTS_API_KEY || '',
  endpoint: (process.env.TTS_ENDPOINT || 'https://texttospeech.googleapis.com/v1').replace(/\/$/, ''),
  maxTextLength: toInt(process.env.MAX_TEXT_LENGTH, 500),
  audioTtlMinutes: toInt(process.env.AUDIO_TTL_MINUTES, 15),
};
