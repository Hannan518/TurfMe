import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import useVenues from "../hooks/useVenues.js";
import VenueCard from "../components/ui/VenueCard.jsx";
import Button from "../components/ui/Button.jsx";
import { areas, sports } from "../data/site.js";

export default function VenuesPage() {
  const [params, setParams] = useSearchParams();
  const { venues, loading, error, demo, retry, total } = useVenues(
    params.toString(),
  );
  function filter(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget))
      if (value) next.set(key, value);
    setParams(next);
  }
  return (
    <div className="inner-page content-width">
      <header className="inner-page__heading">
        <span className="eyebrow">Lahore. Your playing field.</span>
        <h1>
          Find your <span>home ground.</span>
        </h1>
        <p>Pick your sport. Bring your people. Make it a game.</p>
      </header>
      <form key={params.toString()} className="venue-filters" onSubmit={filter}>
        <label className="search-control">
          <span className="sr-only">Venue name or area</span>
          <Search size={18} />
          <input
            name="search"
            type="search"
            defaultValue={params.get("search") || ""}
            placeholder="Search grounds or areas"
            maxLength={100}
          />
        </label>
        <label>
          <span className="sr-only">Sport</span>
          <select name="sport" defaultValue={params.get("sport") || ""}>
            <option value="">All sports</option>
            {sports.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Area</span>
          <select name="area" defaultValue={params.get("area") || ""}>
            <option value="">All areas</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select name="sort" defaultValue={params.get("sort") || "name"}>
            <option value="name">Recommended</option>
            <option value="price">Price: low to high</option>
          </select>
        </label>
        <Button type="submit">
          <SlidersHorizontal size={16} /> Find grounds
        </Button>
      </form>
      <div className="results-heading">
        <p>
          {loading
            ? "Finding your next game…"
            : `${venues.length} ${venues.length === 1 ? "ground" : "grounds"} to make your own`}
        </p>
        {params.size > 0 && (
          <button className="text-button" onClick={() => setParams({})}>
            Clear filters
          </button>
        )}
      </div>
      {demo && (
        <div className="info-note" role="status">
          Explore the interface with fictional demo venues. Live availability
          and reservations are not enabled in this preview.
        </div>
      )}
      {error ? (
        <div className="empty-state" role="alert">
          <h2>We couldn’t load the grounds.</h2>
          <p>{error}</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : loading ? (
        <div
          className="venue-grid"
          aria-busy="true"
          aria-label="Loading grounds"
        >
          {[1, 2, 3].map((i) => (
            <div className="skeleton-card" key={i} />
          ))}
        </div>
      ) : venues.length ? (
        <div className="venue-grid">
          {venues.map((venue) => (
            <VenueCard key={venue._id} venue={venue} demo={demo} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No grounds this time.</h2>
          <p>Try another area or sport. Your next game is out there.</p>
          <Button onClick={() => setParams({})}>
            Explore all grounds <ArrowUpRight size={16} />
          </Button>
        </div>
      )}
      {!demo && !loading && !error && total > 12 && (
        <div className="workspace-bar">
          <Button
            disabled={Number(params.get("page") || 1) <= 1}
            onClick={() =>
              setParams({
                ...Object.fromEntries(params),
                page: Number(params.get("page") || 1) - 1,
              })
            }
          >
            Previous
          </Button>
          <span>
            Page {params.get("page") || 1} of {Math.ceil(total / 12)}
          </span>
          <Button
            disabled={Number(params.get("page") || 1) * 12 >= total}
            onClick={() =>
              setParams({
                ...Object.fromEntries(params),
                page: Number(params.get("page") || 1) + 1,
              })
            }
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
