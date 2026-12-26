export default function AthleteArtwork() {
  return (
    <div className="athlete-artwork" aria-hidden="true">
      <div className="athlete-artwork__glow" />
      <div className="pitch-stripe">
        <span className="pitch-line pitch-line--top" />
        <span className="pitch-line pitch-line--bottom" />
      </div>
      <div className="sport-ticker">
        <span>
          WIN · BOOK · PLAY · WIN · BOOK · PLAY · WIN · BOOK · PLAY · WIN · BOOK
          · PLAY · WIN · BOOK · PLAY ·
        </span>
      </div>
      <span className="field-outline" />
      <span className="plus-marks">
        ＋<br />＋<br />＋
      </span>
      <img
        className="hero-player"
        src="/artwork/hero-duo.png"
        alt=""
        fetchPriority="high"
        width="1122"
        height="1402"
      />
    </div>
  );
}
