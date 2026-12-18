const config = require('./utils/config');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const ttsRoutes = require('./routes/ttsRoutes');
const { apiLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { AUDIO_DIR, startCleanup } = require('./services/audioStorage');

const app = express();

// needed so rate limiting sees the real client IP behind a host such as Render
if (config.isProduction) app.set('trust proxy', 1);

// audio is loaded from a different origin in production, so allow cross-origin reads
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientOrigins }));
app.use(express.json({ limit: '10kb' }));

app.use('/audio', express.static(AUDIO_DIR, { index: false, maxAge: '5m' }));
app.use('/api', apiLimiter, ttsRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`TTS server running on port ${config.port} (provider: ${config.provider})`);
  startCleanup();
});
