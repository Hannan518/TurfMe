import Button from "../ui/Button.jsx";
import { useUI } from "../../context/UIContext.jsx";
import useRevealOnce from "../../hooks/useRevealOnce.js";
export default function TeamSection() {
  const { openDialog } = useUI();
  const sectionRef = useRevealOnce();
  return (
    <section
      className="team-section"
      id="community"
      aria-labelledby="team-heading"
      ref={sectionRef}
    >
      <span className="outline-word outline-word--team" aria-hidden="true">
        PLAY SPOT
      </span>
      <div className="content-width team-inner">
        <div className="team-copy">
          <h2 id="team-heading">
            Complete
            <br />
            Your <span>Team</span>
          </h2>
          <p>
            Whether you’re flying solo or bringing a crew, find teammates
            <br className="desktop-break" /> instantly. Join existing games or
            create your own squad.
          </p>
          <Button
            variant="secondary"
            onClick={() => openDialog({ type: "team" })}
          >
            Learn More
          </Button>
        </div>
        <div className="team-visual" data-reveal-trigger>
          <div className="team-speed-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <img
            className="team-artwork"
            src="/artwork/team.png"
            alt="Two football players competing for the ball in a monochrome ink illustration"
            loading="lazy"
            width="1536"
            height="1024"
          />
        </div>
      </div>
    </section>
  );
}
