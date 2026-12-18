import { useState } from 'react';
import { downloadAudio } from '../services/api.js';

export default function DownloadButton({ url, filename, onError }) {
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      const blob = await downloadAudio(url);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className="btn btn-light" onClick={handleDownload} disabled={busy}>
      {busy ? 'Preparing…' : 'Download Audio'}
    </button>
  );
}
