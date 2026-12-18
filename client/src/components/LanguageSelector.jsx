export default function LanguageSelector({ languages, value, onChange, disabled }) {
  return (
    <div className="field">
      <label htmlFor="language-select">Language</label>
      <select id="language-select" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}
