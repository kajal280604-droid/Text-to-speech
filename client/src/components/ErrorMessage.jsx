export default function ErrorMessage({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="error" role="alert">
      <span>{message}</span>
      <button type="button" className="error-close" onClick={onDismiss} aria-label="Dismiss error">
        ×
      </button>
    </div>
  );
}
