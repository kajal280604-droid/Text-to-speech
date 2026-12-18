const config = require('../utils/config');
const AppError = require('../utils/AppError');
const { SUPPORTED_LANGUAGES } = require('../utils/languages');

const TIMEOUT_MS = 15000;
const VOICE_CACHE_MS = 6 * 60 * 60 * 1000;
const QUALITY_RANK = { Neural2: 0, Wavenet: 1, Standard: 2 };

let voiceCache = { loadedAt: 0, voices: [] };

async function toProviderError(res) {
  let detail = '';
  try {
    const body = await res.json();
    detail = (body.error && body.error.message) || '';
  } catch (err) {
    // response had no JSON body
  }

  if (res.status === 401 || res.status === 403 || /api key/i.test(detail)) {
    return new AppError(
      401,
      'Text-to-Speech authentication failed. Check the server API key and make sure the Text-to-Speech API is enabled.',
      'TTS_AUTH_FAILED'
    );
  }
  if (res.status === 429) {
    return new AppError(429, 'Text-to-Speech quota exceeded. Please try again later.', 'TTS_QUOTA_EXCEEDED');
  }
  if (res.status === 400) {
    return new AppError(400, 'The Text-to-Speech service rejected this request.', 'TTS_BAD_REQUEST');
  }
  return new AppError(503, 'The Text-to-Speech service is currently unavailable.', 'TTS_UNAVAILABLE');
}

async function request(endpoint, options = {}) {
  if (!config.apiKey) {
    throw new AppError(500, 'Text-to-Speech is not configured on the server.', 'TTS_NOT_CONFIGURED');
  }

  let res;
  try {
    res = await fetch(`${config.endpoint}${endpoint}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': config.apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new AppError(503, 'Unable to reach the Text-to-Speech service.', 'TTS_UNREACHABLE');
  }

  if (!res.ok) throw await toProviderError(res);
  return res.json();
}

async function loadVoices() {
  if (voiceCache.voices.length && Date.now() - voiceCache.loadedAt < VOICE_CACHE_MS) {
    return voiceCache.voices;
  }

  const data = await request('/voices');
  const supported = new Set(SUPPORTED_LANGUAGES.map((lang) => lang.code));
  const voices = [];

  for (const v of data.voices || []) {
    const quality = /-(Standard|Wavenet|Neural2)-/.exec(v.name);
    const language = (v.languageCodes || []).find((code) => supported.has(code));
    if (!quality || !language) continue;

    const gender = (v.ssmlGender || 'NEUTRAL').toLowerCase();
    voices.push({
      id: v.name,
      name: `${quality[1]} ${v.name.split('-').pop()}`,
      language,
      gender: gender.charAt(0).toUpperCase() + gender.slice(1),
    });
  }

  voices.sort(
    (a, b) =>
      a.language.localeCompare(b.language) ||
      QUALITY_RANK[a.name.split(' ')[0]] - QUALITY_RANK[b.name.split(' ')[0]] ||
      a.name.localeCompare(b.name)
  );

  voiceCache = { loadedAt: Date.now(), voices };
  return voices;
}

async function listVoices(language) {
  const voices = await loadVoices();
  return language ? voices.filter((v) => v.language === language) : voices;
}

async function synthesize({ text, language, voice }) {
  const data = await request('/text:synthesize', {
    method: 'POST',
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: language, name: voice },
      audioConfig: { audioEncoding: 'MP3' },
    }),
  });

  if (!data.audioContent) {
    throw new AppError(503, 'The Text-to-Speech service returned no audio.', 'TTS_EMPTY_RESPONSE');
  }
  return Buffer.from(data.audioContent, 'base64');
}

module.exports = { listVoices, synthesize };
