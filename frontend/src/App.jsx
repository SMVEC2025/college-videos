import { useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import VideoCard from './components/VideoCard.jsx';
import PlayerModal from './components/PlayerModal.jsx';
import { SkeletonGrid, ErrorState, EmptyState } from './components/States.jsx';
import { useVideos, useGroupedByYear } from './hooks/useVideos.js';

export default function App() {
  const { videos, status, error } = useVideos();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(null); // currently-playing video

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return videos;
    return videos.filter(
      (v) => v.title.toLowerCase().includes(q) ||
             v.fileName.toLowerCase().includes(q)
    );
  }, [videos, query]);

  const grouped = useGroupedByYear(filtered);
  const featured = videos[0];
  const searching = query.trim().length > 0;

  return (
    <div id="top">
      <Navbar query={query} onQuery={setQuery} />

      {status === 'ready' && !searching && (
        <Hero video={featured} onPlay={setActive} />
      )}

      <main className="wrap">
        {status === 'loading' && (
          <>
            <div className="rowhead"><h2 className="rowhead__title">Loading…</h2></div>
            <SkeletonGrid />
          </>
        )}

        {status === 'error' && <ErrorState message={error} />}

        {status === 'ready' && filtered.length === 0 && (
          <EmptyState query={query} />
        )}

        {status === 'ready' && filtered.length > 0 && (
          searching ? (
            <>
              <div className="rowhead">
                <h2 className="rowhead__title">Search results</h2>
                <span className="rowhead__count">{filtered.length}</span>
              </div>
              <div className="grid">
                {filtered.map((v) => (
                  <VideoCard key={v.id} video={v} onPlay={setActive} />
                ))}
              </div>
            </>
          ) : (
            grouped.map(({ year, items }) => (
              <section key={year} className="rowsection">
                <div className="rowhead">
                  <h2 className="rowhead__title">{year}</h2>
                  <span className="rowhead__count">
                    {items.length} video{items.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="grid">
                  {items.map((v) => (
                    <VideoCard key={v.id} video={v} onPlay={setActive} />
                  ))}
                </div>
              </section>
            ))
          )
        )}
      </main>

      <footer className="foot">
        <p>Made with memories · {new Date().getFullYear()}</p>
      </footer>

      {active && <PlayerModal video={active} onClose={() => setActive(null)} />}
    </div>
  );
}
