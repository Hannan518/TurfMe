import { MapPin, ArrowUpRight } from "lucide-react";
import Button from "./Button.jsx";
import { currency } from "../../data/site.js";
import { useUI } from "../../context/UIContext.jsx";

export default function VenueCard({ venue, demo }) {
  const { openDialog } = useUI();
  const rate = Math.min(...venue.grounds.map((g) => g.hourlyRate));
  return (
    <article className="venue-card">
      <div className="venue-card__image">
        <img
          src={venue.image || venue.images?.[0]?.url || "/venues/futsal.jpg"}
          alt={venue.name}
          loading="lazy"
        />
        <span className="sport-badge">
          {[...new Set(venue.grounds.map((g) => g.sport))].join(" · ")}
        </span>
      </div>
      <div className="venue-card__body">
        <span className="venue-location">
          <MapPin size={13} />
          {venue.area}, Lahore
        </span>
        <h2>{venue.name}</h2>
        <p>{venue.description}</p>
        <div className="facility-list">
          {venue.amenities.slice(0, 3).map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>
        <div className="venue-card__bottom">
          <div>
            <small>From</small>
            <strong>
              {currency(rate)}
              <small> / hour</small>
            </strong>
          </div>
          <Button
            variant="secondary"
            onClick={() => openDialog({ type: "venue", venue, demo })}
          >
            View Ground <ArrowUpRight size={14} />
          </Button>
        </div>
      </div>
    </article>
  );
}
