export default function VoiceSelector({ voices, value, onChange, loading, disabled }) {
  const empty = !loading && voices.length === 0;

  return (
    <div className="field">
      <label htmlFor="voice-select">Voice</label>
      <select
        id="voice-select"
        value={value}
        disabled={disabled || loading || empty}
        onChange={(e) => onChange(e.target.value)}
      >
        {loading && <option value="">Loading voices…</option>}
        {empty && <option value="">No voices available</option>}
        {voices.map((voice) => (
          <option key={voice.id} value={voice.id}>
            {voice.name} ({voice.gender})
          </option>
        ))}
      </select>
    </div>
  );
}
