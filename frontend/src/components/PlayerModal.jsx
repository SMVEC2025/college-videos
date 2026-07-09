import { useEffect, useRef, useState } from 'react';

/**
 * Streams via our /api/stream/:id proxy (Range-enabled, fast seeking).
 * If that errors for any reason, we fall back to Drive's embed player so
 * a video always plays.
 */
export default function PlayerModal({ video, onClose }) {
  const videoRef = useRef(null);
  const [useEmbed, setUseEmbed] = useState(false);

  // Close on Escape + lock background scroll while open.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // Reset fallback when switching videos.
  useEffect(() => { setUseEmbed(false); }, [video?.id]);

  if (!video) return null;

  const streamSrc = `/api/stream/${video.id}`;
  const embedSrc = `https://drive.google.com/file/d/${video.id}/preview`;

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__panel" role="dialog" aria-modal="true" aria-label={video.title}>
        <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal__frame">
          {useEmbed ? (
            <iframe
              title={video.title}
              src={embedSrc}
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          ) : (
            <video
              ref={videoRef}
              src={streamSrc}
              poster={video.thumbnailLarge}
              controls
              autoPlay
              playsInline
              preload="metadata"
              onError={() => setUseEmbed(true)}
            />
          )}
        </div>

        <div className="modal__meta">
          <h2 className="modal__title">{video.title}</h2>
          <div className="modal__actions">
            <a
              className="btn btn--ghost"
              href={`https://drive.google.com/uc?export=download&id=${video.id}`}
              target="_blank"
              rel="noreferrer"
            >
              ⬇ Download
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
