import { ArrowUpRight } from "lucide-react";
import Button from "../ui/Button.jsx";
import AthleteArtwork from "./AthleteArtwork.jsx";
import TrustBadge from "./TrustBadge.jsx";

export default function HeroSection() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <span className="outline-word outline-word--hero" aria-hidden="true">
        PLAY SPOT
      </span>
      <div className="content-width hero-inner">
        <div className="hero-copy">
          <h1 id="hero-heading">
            Book Your Game
            <br />
            Own the Turf
          </h1>
          <p>
            Skip the calls, skip the hassle. Find and book top-quality turfs
            near you
            <br className="desktop-break" /> in just a few clicks. Fast, easy,
            and made for players who don’t like waiting.
          </p>
          <div className="hero-actions">
            <Button to="/venues">
              Book Your Spot <ArrowUpRight size={15} className="button-arrow" />
            </Button>
            <Button to="/partner" variant="secondary">
              List Your Venue
            </Button>
          </div>
          <TrustBadge />
        </div>
        <AthleteArtwork />
      </div>
      <div className="social-rail" aria-label="TurfMe community">
        <span className="social-rail__icon">P</span>
        <span className="social-rail__icon">◎</span>
        <span className="social-rail__icon">✚</span>
        <span className="social-rail__label">FOR THE LOVE OF PLAY</span>
      </div>
    </section>
  );
}
