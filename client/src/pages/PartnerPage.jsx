import { useAccount } from "../context/AccountContext.jsx";
import { Check, ArrowUpRight } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import FormFeedback from "../components/ui/FormFeedback.jsx";
import useSubmission from "../hooks/useSubmission.js";
import { sendApplication } from "../services/api.js";
import { areas, sports } from "../data/site.js";

export default function PartnerPage() {
  const { user, loading } = useAccount();
  const form = useSubmission((data) =>
    sendApplication({ ...data, linkAccount: true }),
  );
  return (
    <section className="inner-page content-width form-page">
      <div className="form-page__intro">
        <span className="eyebrow">Your ground deserves a full house.</span>
        <h1>
          A bigger stage.
          <br />
          <span>For your venue.</span>
        </h1>
        <p>
          Bring your ground to the players who are looking for it. Join TurfMe’s
          growing network of sports venues in Lahore.
        </p>
        <ul className="partner-benefits">
          {[
            "Help new players discover your ground.",
            "Keep your schedule and pricing in one place.",
            "Spend less time on calls, more time on the game.",
          ].map((t) => (
            <li key={t}>
              <Check size={18} />
              {t}
            </li>
          ))}
        </ul>
        <span className="partner-caption">
          Futsal. Cricket. Padel. One city. More games.
        </span>
      </div>
      {loading ? (
        <p role="status">Loading account…</p>
      ) : !user ? (
        <div className="form-panel">
          <h2>Apply with your account</h2>
          <p>Sign in or register so we can link an approved venue to you.</p>
          <Button to="/account" state={{ back: "/partner" }}>
            Sign in to apply →
          </Button>
        </div>
      ) : user.roles.includes("owner") ? (
        <div className="form-panel">
          <h2>You already have owner access.</h2>
          <p>
            Submit a new venue, update rates or check reservations from your
            dashboard.
          </p>
          <Button to="/account?view=owner">Manage venues →</Button>
        </div>
      ) : user.roles.includes("admin") ? (
        <div className="form-panel">
          <h2>Review venue partners</h2>
          <p>Check owner applications and venues waiting for publication.</p>
          <Button to="/account?view=admin">Admin review →</Button>
        </div>
      ) : (
        <form className="form-panel" onSubmit={form.onSubmit}>
          <h2>Apply for owner access</h2>
          <p>
            Once approved, you can submit a venue and set its rates under Manage
            venues.
          </p>
          <div className="form-row">
            <label>
              Your name
              <input
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                minLength={7}
                maxLength={30}
              />
            </label>
          </div>
          <label>
            Email address
            <input
              name="email"
              readOnly
              value={user.email}
              type="email"
              autoComplete="email"
              required
              maxLength={200}
            />
          </label>
          <label>
            Venue name
            <input name="venueName" required minLength={2} maxLength={120} />
          </label>
          <div className="form-row">
            <label>
              Area
              <select name="area" required defaultValue="">
                <option value="" disabled>
                  Select an area
                </option>
                {areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              Sport
              <select name="sport" required defaultValue="">
                <option value="" disabled>
                  Select a sport
                </option>
                {sports.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Anything else? <small>(optional)</small>
            <textarea
              name="message"
              rows={3}
              maxLength={3000}
              placeholder="Tell us a little about your ground."
            />
          </label>
          <FormFeedback
            {...form}
            message="Application received. Once approved, sign in again and open Manage venues to add your ground."
          />
          <Button type="submit" disabled={form.pending}>
            {form.pending ? "Submitting…" : "Apply for owner access"}
            <ArrowUpRight size={16} />
          </Button>
        </form>
      )}
    </section>
  );
}
