import { useState, useEffect, useRef } from "react";
import BookingList from "../components/ui/BookingList.jsx";
import useResource from "../hooks/useResource.js";
import { request } from "../services/api.js";
import { areas, sports } from "../data/site.js";
import Button from "../components/ui/Button.jsx";

function Rates({ ground }) {
  return (
    <div className="form-row">
      <label>
        Hourly rate (PKR)
        <input
          type="number"
          name="hourlyRate"
          min="1"
          max="100000"
          required
          defaultValue={ground?.hourlyRate}
        />
      </label>
      <label>
        Peak rate (PKR)
        <input
          type="number"
          name="peakRate"
          min="1"
          max="100000"
          required
          defaultValue={ground?.peakRate}
        />
      </label>
    </div>
  );
}
export function Management({ role }) {
  const { data, issue, refresh } = useResource("/" + role);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const feedback = useRef(null);
  useEffect(() => {
    if (notice && data) feedback.current?.scrollIntoView({ block: "nearest" });
  }, [notice, data]);
  async function save(path, method, body, success) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await request(path, { method, body: JSON.stringify(body) });
      setNotice({ message: success });
      refresh();
    } catch (err) {
      setNotice({ message: err.message, error: true });
    } finally {
      setBusy(false);
    }
  }
  function submit(e, id) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    body.hourlyRate = Number(body.hourlyRate);
    body.peakRate = Number(body.peakRate);
    if (id)
      save(
        "/owner/grounds/" + id,
        "PATCH",
        body,
        "Prices updated for future reservations.",
      );
    else save("/owner/venues", "POST", body, "Venue sent for review.");
  }
  function action(kind, id, status, label) {
    return (
      <Button
        variant="secondary"
        disabled={busy}
        onClick={() =>
          save(
            "/admin/" + kind + "/" + id,
            "PATCH",
            { status },
            "Review saved.",
          )
        }
      >
        {label}
      </Button>
    );
  }
  if (!data) return <p>{issue || "Loading…"}</p>;
  return (
    <>
      {notice && (
        <p ref={feedback} role={notice.error ? "alert" : "status"}>
          {notice.message}
        </p>
      )}
      {role === "admin" ? (
        <>
          <h2>Owner applications</h2>
          {!data.applications.length && <p>All applications reviewed.</p>}
          {data.applications.map((a) => (
            <article className="record" key={a._id}>
              <div>
                <h3>
                  {a.venueName} · {a.area} · {a.sport}
                </h3>
                <p>
                  {a.name} · {a.email} · {a.phone}
                </p>
                <p>{a.message}</p>
                {!a.applicant && (
                  <p>Guest enquiry. Ask the owner to apply while signed in.</p>
                )}
              </div>
              <div className="row-actions">
                {a.applicant &&
                  action("applications", a._id, "approved", "Approve owner")}
                {action("applications", a._id, "rejected", "Reject")}
              </div>
            </article>
          ))}
          <h2>Venue submissions</h2>
          {!data.venues.length && <p>No venues awaiting publication.</p>}
          {data.venues.map((v) => (
            <article className="record" key={v._id}>
              <div>
                <h3>
                  {v.name} · {v.area}
                </h3>
                <p>
                  {v.address} · {v.owner?.email}
                </p>
                <p>{v.description}</p>
              </div>
              <div className="row-actions">
                {action("venues", v._id, "published", "Publish")}
                {action("venues", v._id, "suspended", "Decline")}
              </div>
            </article>
          ))}
          <h2>Contact inbox</h2>
          {!data.enquiries.length && <p>No open messages.</p>}
          {data.enquiries.map((e) => (
            <article className="record" key={e._id}>
              <div>
                <h3>{e.name}</h3>
                <p>
                  {e.email} {e.phone}
                </p>
                <p>{e.message}</p>
              </div>
              {action("enquiries", e._id, "resolved", "Resolve")}
            </article>
          ))}
        </>
      ) : (
        <>
          <h2>My venues</h2>
          {data.venues.map((v) => (
            <article className="record" key={v._id}>
              <div>
                <span className="eyebrow">{v.status}</span>
                <h3>{v.name}</h3>
                <p>{v.address}</p>
              </div>
              {data.grounds
                .filter((g) => g.venue === v._id)
                .map((g) => (
                  <form key={g._id} onSubmit={(e) => submit(e, g._id)}>
                    <h3>{g.name}</h3>
                    <Rates ground={g} />
                    <button className="text-button" disabled={busy}>
                      Save rates
                    </button>
                  </form>
                ))}
            </article>
          ))}
          <details>
            <summary>+ Submit a venue</summary>
            <form className="form-panel" onSubmit={(e) => submit(e)}>
              <p>
                One ground per submission. Open daily from 8 AM to midnight,
                peak rates from 6 PM.
              </p>
              <label>
                Venue name
                <input required name="name" minLength={2} maxLength={120} />
              </label>
              <div className="form-row">
                <label>
                  Area
                  <select name="area">
                    {areas.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Sport
                  <select name="sport">
                    {sports.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Street address
                <input name="address" minLength={4} maxLength={300} required />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  minLength={10}
                  maxLength={3000}
                  required
                />
              </label>
              <Rates />
              <Button type="submit" disabled={busy}>
                Submit for review
              </Button>
            </form>
          </details>
          <h2>Venue reservations</h2>
          <BookingList bookings={data.bookings} />
        </>
      )}
    </>
  );
}
