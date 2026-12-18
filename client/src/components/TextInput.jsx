export default function TextInput({ value, onChange, maxLength, disabled }) {
  const trimmed = value.trim();
  const characters = trimmed.length;
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const overLimit = characters > maxLength;

  return (
    <div className="field">
      <label htmlFor="text-input">Text to convert</label>
      <textarea
        id="text-input"
        rows={7}
        value={value}
        disabled={disabled}
        placeholder="Type or paste the text you want to hear…"
        onChange={(e) => onChange(e.target.value)}
        aria-describedby="text-stats"
        aria-invalid={overLimit}
      />
      <div id="text-stats" className="stats">
        <span className={overLimit ? 'over' : ''}>
          Characters: {characters}/{maxLength}
        </span>
        <span>Words: {words}</span>
      </div>
    </div>
  );
}
