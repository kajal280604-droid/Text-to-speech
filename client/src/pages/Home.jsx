import { useEffect, useState } from 'react';
import TextInput from '../components/TextInput.jsx';
import LanguageSelector from '../components/LanguageSelector.jsx';
import VoiceSelector from '../components/VoiceSelector.jsx';
import GenerateButton from '../components/GenerateButton.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import DownloadButton from '../components/DownloadButton.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { getLanguages, getVoices, generateSpeech, resolveAudioUrl } from '../services/api.js';

export default function Home() {
  const [text, setText] = useState('');
  const [languages, setLanguages] = useState([]);
  const [maxLength, setMaxLength] = useState(500);
  const [language, setLanguage] = useState('');
  const [voices, setVoices] = useState([]);
  const [voice, setVoice] = useState('');
  const [voicesLoading, setVoicesLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioName, setAudioName] = useState('speech.mp3');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getLanguages()
      .then((data) => {
        if (cancelled) return;
        setLanguages(data.languages);
        setMaxLength(data.maxTextLength);
        setLanguage(data.languages[0] ? data.languages[0].code : '');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!language) return undefined;
    let cancelled = false;
    setVoicesLoading(true);
    setVoices([]);
    setVoice('');

    getVoices(language)
      .then((list) => {
        if (cancelled) return;
        setVoices(list);
        setVoice(list[0] ? list[0].id : '');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setVoicesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const handleGenerate = async () => {
    const trimmed = text.trim();
    if (!trimmed) return setError('Enter some text before generating speech.');
    if (trimmed.length > maxLength) {
      return setError(`The text is too long. The limit is ${maxLength} characters.`);
    }
    if (!language || !voice) return setError('Select a language and a voice.');

    setError('');
    setLoading(true);
    try {
      const data = await generateSpeech({ text: trimmed, language, voice });
      setAudioUrl(resolveAudioUrl(data.audioUrl));
      setAudioName(`speech-${language}-${Date.now()}.mp3`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    return undefined;
  };

  const handleClear = () => {
    setText('');
    setAudioUrl('');
    setError('');
  };

  return (
    <main className="page">
      <header className="masthead">
        <h1>Text to Speech</h1>
        <p>Paste or type some text, pick a language and voice, and listen to it read aloud.</p>
      </header>

      <section className="panel" aria-label="Speech settings">
        <TextInput value={text} onChange={setText} maxLength={maxLength} disabled={loading} />

        <div className="selectors">
          <LanguageSelector languages={languages} value={language} onChange={setLanguage} disabled={loading} />
          <VoiceSelector voices={voices} value={voice} onChange={setVoice} loading={voicesLoading} disabled={loading} />
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        <div className="actions">
          <GenerateButton onClick={handleGenerate} loading={loading} disabled={voicesLoading} />
          <button type="button" className="btn btn-ghost" onClick={handleClear} disabled={loading}>
            Clear
          </button>
        </div>
      </section>

      {audioUrl && (
        <section className="deck" aria-label="Generated audio">
          <h2>Generated Audio</h2>
          <AudioPlayer src={audioUrl} />
          <DownloadButton url={audioUrl} filename={audioName} onError={setError} />
        </section>
      )}

      <footer className="footer">Generated audio is kept on the server for a few minutes and then deleted.</footer>
    </main>
  );
}
