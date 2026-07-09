import { useEffect, useState } from 'react';

export default function Navbar({ query, onQuery }) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`topbar ${solid ? 'topbar--solid' : ''}`}>
      <div className="topbar__inner">
        <a className="brand" href="#top">
          <span className="brand__mark">▶</span>
          <span className="brand__text">College Memories</span>
        </a>
        <div className="search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="currentColor" d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/>
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search memories…"
            aria-label="Search memories"
          />
        </div>
      </div>
    </header>
  );
}
