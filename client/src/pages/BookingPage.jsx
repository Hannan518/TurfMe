import { useState, useEffect, useRef } from "react";
import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAccount } from "../context/AccountContext.jsx";
import { request } from "../services/api.js";
import useResource from "../hooks/useResource.js";
import { currency, dateLabel, time } from "../data/site.js";
import Button from "../components/ui/Button.jsx";

export default function BookingPage() {
  const { slug } = useParams();
  const { data: response, issue } = useResource(
    "/venues/" + encodeURIComponent(slug),
  );
  if (!response)
    return (
      <div className="inner-page content-width">
        {issue || "Loading ground…"}{" "}
        <Link to="/venues" className="text-button">
          All grounds
        </Link>
      </div>
    );
  return <Planner key={slug} venue={response.data} />;
}

function Planner({ venue }) {
  const [params, setParams] = useSearchParams();
  const { user, loading } = useAccount();
  const navigate = useNavigate();
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  const date = params.get("date") || today;
  const ground =
    venue.grounds.find((ground) => ground._id === params.get("ground")) ||
    venue.grounds[0];
  const { data, issue, refresh } = useResource(
    "/grounds/" + ground._id + "/slots?date=" + encodeURIComponent(date),
  );
  const chosen = data?.slots.find(
    (slot) => String(slot.hour) === params.get("hour"),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState("");
  const confirmation = useRef(null);
  useEffect(() => {
    if (receipt) {
      confirmation.current.focus({ preventScroll: true });
      confirmation.current.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
    }
  }, [receipt]);
  function select(values) {
    setError("");
    setParams({ date, ground: ground._id, ...values }, { replace: true });
  }
  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const result = await request("/bookings", {
        method: "POST",
        body: JSON.stringify({
          date,
          ground: ground._id,
          hour: chosen.hour,
          price: chosen.price,
        }),
      });
      setReceipt({ ...chosen, reference: result.reference, name: ground.name });
    } catch (err) {
      if (err.status === 401) {
        navigate("/account", {
          state: { back: location.pathname + location.search },
        });
        window.location.reload();
        return;
      }
      setError(err.message);
      refresh();
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="inner-page content-width booking-layout">
      <div className="venue-intro">
        <Link className="text-button" to="/venues">
          ← All grounds
        </Link>
        <img
          alt={venue.name}
          src={venue.images[0]?.url || "/venues/ground.jpg"}
        />
        <span className="eyebrow">{venue.address}</span>
        <h1>{venue.name}</h1>
        <p>{venue.description}</p>
        <div className="facility-list">
          {venue.amenities.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>
      </div>
      {receipt ? (
        <div
          className="form-panel"
          role="status"
          ref={confirmation}
          tabIndex={-1}
        >
          <span className="eyebrow">Booking confirmed</span>
          <h2>{receipt.reference}</h2>
          <p>
            {receipt.name} · {dateLabel(receipt.startsAt)} ·{" "}
            {time(receipt.startsAt)} PKT
          </p>
          <p>One hour · {currency(receipt.price)} due at venue</p>
          <Button to="/account">My bookings →</Button>
        </div>
      ) : (
        <div className="form-panel">
          <h2>Choose your hour</h2>
          <p>All times in Lahore (PKT). Peak rates start at 6 PM.</p>
          <div className="form-row">
            <label>
              Ground
              <select
                disabled={busy}
                value={ground._id}
                onChange={(e) => select({ ground: e.target.value })}
              >
                {venue.grounds.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input
                type="date"
                disabled={busy}
                min={today}
                value={date}
                onChange={(e) => {
                  if (e.target.value) select({ date: e.target.value });
                }}
              />
            </label>
          </div>
          {issue ? (
            <p role="alert">{issue}</p>
          ) : !data ? (
            <p>Checking availability…</p>
          ) : data.slots.length ? (
            <div className="slot-grid">
              {data.slots.map((slot) => (
                <button
                  key={slot.hour}
                  disabled={busy}
                  aria-pressed={chosen === slot}
                  onClick={() => select({ hour: String(slot.hour) })}
                >
                  {time(slot.startsAt)}
                  <small>{currency(slot.price)}</small>
                </button>
              ))}
            </div>
          ) : (
            <p>No free hours left. Try another date.</p>
          )}
          {error && <p role="alert">{error}</p>}
          {!error && data && params.has("hour") && !chosen && (
            <p role="status">
              That hour is no longer available. Choose another time.
            </p>
          )}
          {chosen && (
            <>
              <div className="summary-line">
                <span>
                  {dateLabel(chosen.startsAt)} · {time(chosen.startsAt)}
                  <br />
                  One hour · Pay at venue
                </span>
                <strong>{currency(chosen.price)}</strong>
              </div>
              {user ? (
                <Button onClick={confirm} disabled={busy}>
                  {busy ? "Reserving…" : "Confirm booking"}
                </Button>
              ) : (
                <Button
                  disabled={loading}
                  to="/account"
                  state={{
                    back: "/book/" + venue.slug + "?" + params.toString(),
                  }}
                >
                  Sign in to confirm →
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
