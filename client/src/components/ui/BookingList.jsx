import { useState } from "react";
import { request } from "../../services/api.js";
import { currency, dateLabel, time } from "../../data/site.js";

export default function BookingList({ bookings, refresh }) {
  const [pendingId, setPendingId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function cancel(id) {
    setBusy(true);
    try {
      await request("/bookings/" + id + "/cancel", {
        method: "POST",
        body: "{}",
      });
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!bookings.length) return <p className="empty-record">No bookings yet.</p>;
  return (
    <div className="records">
      {error && <p role="alert">{error}</p>}
      {bookings.map((booking) => {
        const future = new Date(booking.startsAt) > new Date();
        const status =
          booking.status === "confirmed" &&
          new Date(booking.endsAt) < new Date()
            ? "past"
            : booking.status;
        return (
          <article className="record" key={booking._id}>
            <div>
              <span className="eyebrow">
                {status} · {booking.reference}
              </span>
              <h3>
                {booking.ground?.venue?.name} · {booking.ground?.name}
              </h3>
              <p>
                {dateLabel(booking.startsAt)} · {time(booking.startsAt)} PKT ·{" "}
                {currency(booking.priceSnapshot)}
              </p>
            </div>
            {refresh &&
              future &&
              status === "confirmed" &&
              (pendingId === booking._id ? (
                <div>
                  <p>Release this hour?</p>
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => cancel(booking._id)}
                  >
                    Yes, cancel
                  </button>{" "}
                  ·{" "}
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => setPendingId(null)}
                  >
                    Keep it
                  </button>
                </div>
              ) : (
                <button
                  className="text-button"
                  onClick={() => setPendingId(booking._id)}
                >
                  Cancel booking
                </button>
              ))}
          </article>
        );
      })}
    </div>
  );
}
