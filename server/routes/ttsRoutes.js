const express = require('express');
const controller = require('../controllers/ttsController');
const validateTtsRequest = require('../middleware/validateTts');
const { ttsLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/health', controller.health);
router.get('/languages', controller.getLanguages);
router.get('/voices', controller.getVoices);
router.post('/tts', ttsLimiter, validateTtsRequest, controller.createSpeech);

module.exports = router;
