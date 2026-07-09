export default function Hero({ video, onPlay }) {
  if (!video) return null;
  return (
    <section className="hero" style={{ '--hero-img': `url("${video.thumbnailLarge}")` }}>
      <div className="hero__bg" />
      <div className="hero__shade" />
      <div className="hero__content">
        <span className="hero__eyebrow">Featured memory</span>
        <h1 className="hero__title">{video.title}</h1>
        <p className="hero__tag">Every moment, replayed.</p>
        <button className="btn btn--play" onClick={() => onPlay(video)}>
          <span>▶</span> Play
        </button>
      </div>
    </section>
  );
}
