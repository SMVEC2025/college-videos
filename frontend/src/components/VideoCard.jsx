import { memo, useState } from 'react';

function formatDuration(ms) {
  if (!ms) return null;
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = String(s % 60).padStart(2, '0');
  return `${m}:${sec}`;
}

function VideoCard({ video, onPlay }) {
  const [loaded, setLoaded] = useState(false);
  const duration = formatDuration(video.durationMs);

  return (
    <article
      className="card"
      tabIndex={0}
      role="button"
      aria-label={`Play ${video.title}`}
      onClick={() => onPlay(video)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPlay(video); }
      }}
    >
      <div className="card__thumb">
        {!loaded && <div className="card__thumb-skeleton" />}
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          style={{ opacity: loaded ? 1 : 0 }}
        />
        <div className="card__play"><span>▶</span></div>
        {duration && <span className="card__badge">{duration}</span>}
      </div>
      <div className="card__body">
        <h3 className="card__title">{video.title}</h3>
      </div>
    </article>
  );
}

export default memo(VideoCard);
