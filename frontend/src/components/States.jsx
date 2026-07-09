export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }).map((_, i) => (
        <div className="sk" key={i}>
          <div className="sk__thumb" />
          <div className="sk__line" />
          <div className="sk__line sk__line--short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message }) {
  return (
    <div className="state">
      <h3>Couldn’t load your videos</h3>
      <p><code>{message}</code></p>
      <p>Check that the backend is running and <code>backend/.env</code> has a
        valid Drive folder ID + API key, and that the folder is shared publicly.</p>
    </div>
  );
}

export function EmptyState({ query }) {
  return (
    <div className="state">
      <h3>{query ? `No matches for “${query}”` : 'No videos yet'}</h3>
      <p>{query ? 'Try a different title.' : 'Add videos to your Drive folder and refresh.'}</p>
    </div>
  );
}
