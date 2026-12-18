export default function GenerateButton({ onClick, loading, disabled }) {
  return (
    <button type="button" className="btn btn-primary" onClick={onClick} disabled={loading || disabled}>
      {loading ? (
        <>
          <span className="spinner" aria-hidden="true" />
          Generating…
        </>
      ) : (
        'Generate Speech'
      )}
    </button>
  );
}
