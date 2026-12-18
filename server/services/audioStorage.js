const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../utils/config');

const fsp = fs.promises;
const AUDIO_DIR = path.join(__dirname, '..', 'audio');
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

fs.mkdirSync(AUDIO_DIR, { recursive: true });

async function saveAudio(buffer) {
  const fileName = `${crypto.randomUUID()}.mp3`;
  await fsp.writeFile(path.join(AUDIO_DIR, fileName), buffer);
  return fileName;
}

// Generated audio is temporary, so anything older than the TTL gets deleted
async function removeExpiredFiles() {
  const maxAge = config.audioTtlMinutes * 60 * 1000;
  try {
    const files = await fsp.readdir(AUDIO_DIR);
    for (const file of files) {
      if (!file.endsWith('.mp3')) continue;
      const filePath = path.join(AUDIO_DIR, file);
      const { mtimeMs } = await fsp.stat(filePath);
      if (Date.now() - mtimeMs > maxAge) await fsp.unlink(filePath);
    }
  } catch (err) {
    console.error('Audio cleanup failed:', err.message);
  }
}

function startCleanup() {
  removeExpiredFiles();
  setInterval(removeExpiredFiles, CLEANUP_INTERVAL_MS).unref();
}

module.exports = { AUDIO_DIR, saveAudio, removeExpiredFiles, startCleanup };
