const config = require('../utils/config');
const AppError = require('../utils/AppError');

const providers = {
  google: require('./googleProvider'),
  gtts: require('./gttsProvider'),
};

const provider = providers[config.provider];
if (!provider) {
  throw new Error(`Unknown TTS_PROVIDER "${config.provider}". Use one of: ${Object.keys(providers).join(', ')}`);
}

const getVoices = (language) => provider.listVoices(language);

async function generateSpeech({ text, language, voice }) {
  const voices = await provider.listVoices(language);
  const selected = voice ? voices.find((v) => v.id === voice) : voices[0];

  if (!selected) {
    throw new AppError(
      400,
      voice ? 'The selected voice is not available for this language.' : 'No voices are available for this language.',
      'INVALID_VOICE'
    );
  }

  const audio = await provider.synthesize({ text, language, voice: selected.id });
  return { audio, voice: selected };
}

module.exports = { getVoices, generateSpeech, providerName: config.provider };
