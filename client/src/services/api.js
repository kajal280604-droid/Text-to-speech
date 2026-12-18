import axios from 'axios';

// Leave VITE_API_BASE_URL empty in development (Vite proxies /api). Set it when the API is hosted elsewhere.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const http = axios.create({ baseURL: BASE_URL, timeout: 30000 });

function toError(err) {
  if (err.response) {
    const message = err.response.data && err.response.data.message;
    return new Error(message || `Request failed with status ${err.response.status}.`);
  }
  if (err.code === 'ECONNABORTED') {
    return new Error('The request timed out. Please try again.');
  }
  return new Error('Network error. Check your connection and make sure the server is running.');
}

export const resolveAudioUrl = (path) => (/^https?:\/\//.test(path) ? path : `${BASE_URL}${path}`);

export async function getLanguages() {
  try {
    const { data } = await http.get('/api/languages');
    return data;
  } catch (err) {
    throw toError(err);
  }
}

export async function getVoices(language) {
  try {
    const { data } = await http.get('/api/voices', { params: { language } });
    return data.voices;
  } catch (err) {
    throw toError(err);
  }
}

export async function generateSpeech({ text, language, voice }) {
  try {
    const { data } = await http.post('/api/tts', { text, language, voice });
    return data;
  } catch (err) {
    throw toError(err);
  }
}

export async function downloadAudio(url) {
  try {
    const { data } = await http.get(url, { responseType: 'blob' });
    return data;
  } catch (err) {
    throw new Error('Could not download the audio file. Please try again.');
  }
}
