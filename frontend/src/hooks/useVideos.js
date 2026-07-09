import { useEffect, useState, useMemo } from 'react';

/** Fetch the video list once and expose loading/error state. */
export function useVideos() {
  const [videos, setVideos] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/videos');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        if (!alive) return;
        setVideos(data.videos);
        setStatus('ready');
      } catch (err) {
        if (!alive) return;
        setError(err.message);
        setStatus('error');
      }
    })();
    return () => { alive = false; };
  }, []);

  return { videos, status, error };
}

/** Group a flat list into rows by year, newest year first. */
export function useGroupedByYear(videos) {
  return useMemo(() => {
    const groups = new Map();
    for (const v of videos) {
      const year = v.timestamp
        ? new Date(v.timestamp).getFullYear()
        : (v.createdTime ? new Date(v.createdTime).getFullYear() : 'Other');
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(v);
    }
    return [...groups.entries()]
      .sort((a, b) => (b[0] > a[0] ? 1 : -1))
      .map(([year, items]) => ({ year, items }));
  }, [videos]);
}
