import { useEffect, useRef } from "react";
import { X, MapPin, Users, ArrowUpRight } from "lucide-react";
import { useUI } from "../../context/UIContext.jsx";
import Button from "./Button.jsx";
import { currency } from "../../data/site.js";

export default function DialogHost() {
  const { dialog, closeDialog } = useUI();
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (dialog) {
      el.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        el.close();
        document.body.style.overflow = previous;
      };
    }
  }, [dialog]);
  const venue = dialog?.venue;
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={closeDialog}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDialog();
      }}
    >
      <button
        className="dialog-close"
        onClick={closeDialog}
        aria-label="Close dialog"
      >
        <X size={20} />
      </button>
      {dialog?.type === "team" ? (
        <div className="dialog-content">
          <div className="dialog-emblem">
            <Users size={28} />
          </div>
          <span className="eyebrow">Better together.</span>
          <h2 id="dialog-title">
            Your people.
            <br />
            <span>Your next game.</span>
          </h2>
          <p>
            We’re building a place for players to connect, form squads, and find
            their next match. Team matching is on the roadmap.
          </p>
          <p>
            For now, explore Lahore’s grounds and bring your crew. Have an idea
            for the community? We’d love to hear it.
          </p>
          <div className="dialog-actions">
            <Button to="/venues" onClick={closeDialog}>
              Explore Grounds <ArrowUpRight size={16} />
            </Button>
            <Button to="/contact" variant="secondary" onClick={closeDialog}>
              Share an idea
            </Button>
          </div>
        </div>
      ) : venue ? (
        <div className="dialog-content">
          <span className="eyebrow">
            {dialog.demo ? "Demo ground" : "Find your next match"}
          </span>
          <h2 id="dialog-title">{venue.name}</h2>
          <p className="venue-location">
            <MapPin size={15} />
            {venue.address}
          </p>
          <p>{venue.description}</p>
          <div className="ground-options">
            {venue.grounds.map((g) => (
              <div className="ground-option" key={g._id || g.name}>
                <div>
                  <strong>{g.name}</strong>
                  <small>{g.sport}</small>
                </div>
                <div>
                  <strong>{currency(g.hourlyRate)} / hr</strong>
                  <small>Peak: {currency(g.peakRate)} / hr</small>
                </div>
              </div>
            ))}
          </div>
          <p className="dialog-note">
            {dialog.demo
              ? "This is an illustrative listing. It cannot accept reservations."
              : "Reserve an hour and pay at the venue."}
          </p>
          <div className="dialog-actions">
            {!dialog.demo && (
              <Button to={"/book/" + venue.slug} onClick={closeDialog}>
                Check availability →
              </Button>
            )}
            <Button to="/contact" variant="secondary" onClick={closeDialog}>
              Ask about a ground <ArrowUpRight size={16} />
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
