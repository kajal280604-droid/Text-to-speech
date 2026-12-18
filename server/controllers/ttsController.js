const config = require('../utils/config');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { SUPPORTED_LANGUAGES, isSupportedLanguage } = require('../utils/languages');
const ttsService = require('../services/ttsService');
const { saveAudio } = require('../services/audioStorage');

const health = (req, res) => {
  res.json({ success: true, status: 'ok', provider: ttsService.providerName, uptime: Math.round(process.uptime()) });
};

const getLanguages = (req, res) => {
  res.json({ success: true, languages: SUPPORTED_LANGUAGES, maxTextLength: config.maxTextLength });
};

const getVoices = asyncHandler(async (req, res) => {
  const { language } = req.query;
  if (language !== undefined && (typeof language !== 'string' || !isSupportedLanguage(language))) {
    throw new AppError(400, 'Unsupported language.', 'INVALID_LANGUAGE');
  }
  const voices = await ttsService.getVoices(language);
  res.json({ success: true, voices });
});

const createSpeech = asyncHandler(async (req, res) => {
  const { text, language, voice } = req.body;
  const { audio } = await ttsService.generateSpeech({ text, language, voice });
  const fileName = await saveAudio(audio);
  res.status(201).json({ success: true, audioUrl: `/audio/${fileName}` });
});

module.exports = { health, getLanguages, getVoices, createSpeech };
