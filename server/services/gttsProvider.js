// Key-free fallback that uses the public Google Translate voice.
// It is unofficial and offers one voice per language, so prefer the "google" provider.
const AppError = require('../utils/AppError');
const { SUPPORTED_LANGUAGES } = require('../utils/languages');

const MAX_CHUNK = 180;
const TIMEOUT_MS = 15000;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

// language code -> Translate language + host (the host changes the accent)
const SETTINGS = {
  'en-US': { tl: 'en', host: 'translate.google.com' },
  'en-GB': { tl: 'en', host: 'translate.google.co.uk' },
  'en-IN': { tl: 'en', host: 'translate.google.co.in' },
  'hi-IN': { tl: 'hi', host: 'translate.google.com' },
  'gu-IN': { tl: 'gu', host: 'translate.google.com' },
  'mr-IN': { tl: 'mr', host: 'translate.google.com' },
  'es-ES': { tl: 'es', host: 'translate.google.com' },
  'fr-FR': { tl: 'fr', host: 'translate.google.com' },
  'de-DE': { tl: 'de', host: 'translate.google.com' },
};

const VOICES = SUPPORTED_LANGUAGES.map((lang) => ({
  id: `gtts-${lang.code}`,
  name: 'Standard',
  language: lang.code,
  gender: 'Neutral',
}));

// The endpoint only accepts short input, so long text is cut at sentence/word boundaries
function splitText(text, max = MAX_CHUNK) {
  const sentences = text.match(/[^.!?\u0964\n]+[.!?\u0964\n]*/g) || [text];
  const splitWord = (word) => word.match(new RegExp(`.{1,${max}}`, 'gu')) || [];

  const units = [];
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (trimmed.length <= max) {
      units.push(trimmed);
      continue;
    }
    let line = '';
    for (const word of trimmed.split(/\s+/).flatMap(splitWord)) {
      if (line && line.length + word.length + 1 > max) {
        units.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    if (line) units.push(line);
  }

  const chunks = [];
  let current = '';
  for (const unit of units) {
    if (current && current.length + unit.length + 1 > max) {
      chunks.push(current);
      current = unit;
    } else {
      current = current ? `${current} ${unit}` : unit;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchChunk(chunk, { tl, host }, index, total) {
  const params = new URLSearchParams({
    ie: 'UTF-8',
    q: chunk,
    tl,
    total: String(total),
    idx: String(index),
    textlen: String(chunk.length),
    client: 'tw-ob',
  });

  let res;
  try {
    res = await fetch(`https://${host}/translate_tts?${params}`, {
      headers: { 'User-Agent': USER_AGENT, Referer: 'https://translate.google.com/' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new AppError(503, 'Unable to reach the Text-to-Speech service.', 'TTS_UNREACHABLE');
  }

  if (res.status === 429) {
    throw new AppError(429, 'Text-to-Speech quota exceeded. Please try again later.', 'TTS_QUOTA_EXCEEDED');
  }
  if (!res.ok) {
    throw new AppError(503, 'The Text-to-Speech service is currently unavailable.', 'TTS_UNAVAILABLE');
  }
  return Buffer.from(await res.arrayBuffer());
}

async function listVoices(language) {
  return language ? VOICES.filter((v) => v.language === language) : VOICES;
}

async function synthesize({ text, language }) {
  const settings = SETTINGS[language];
  const chunks = splitText(text);
  const parts = [];
  for (let i = 0; i < chunks.length; i += 1) {
    parts.push(await fetchChunk(chunks[i], settings, i, chunks.length));
  }
  return Buffer.concat(parts);
}

module.exports = { listVoices, synthesize, splitText };
