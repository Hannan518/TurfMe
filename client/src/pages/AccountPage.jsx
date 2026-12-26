import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAccount } from "../context/AccountContext.jsx";
import Button from "../components/ui/Button.jsx";
import BookingList from "../components/ui/BookingList.jsx";
import useResource from "../hooks/useResource.js";
import { Management } from "./Management.jsx";

export default function AccountPage() {
  const { user, auth, loading, error: sessionError } = useAccount();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const back = location.state?.back;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await auth(
        user ? "logout" : register ? "register" : "login",
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      setRegister(false);
      if (!user && back) navigate(back, { replace: true });
      else navigate("/account", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return <div className="inner-page content-width">Loading account…</div>;
  if (user)
    return (
      <Dashboard user={user} onLogout={submit} busy={busy} error={error} />
    );
  return (
    <section className="inner-page content-width form-page">
      <div className="form-page__intro">
        <span className="eyebrow">Your TurfMe account</span>
        <h1>
          {register ? "Join the" : "Welcome"}{" "}
          <span>{register ? "game." : "back."}</span>
        </h1>
        <p>
          Reserve an hour, keep your match details together and manage upcoming
          games.
        </p>
        <Link className="text-button" to="/venues">
          Browse grounds →
        </Link>
      </div>
      <form className="form-panel" onSubmit={submit}>
        <h2>{register ? "Create a player account" : "Sign in"}</h2>
        {register && (
          <label>
            Full name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
            />
          </label>
        )}
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            placeholder="At least 8 characters"
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {(error || sessionError) && <p role="alert">{error || sessionError}</p>}
        <Button type="submit" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </Button>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setRegister(!register);
            setError("");
          }}
        >
          {register
            ? "Already registered? Sign in"
            : "New here? Create account"}
        </button>
      </form>
    </section>
  );
}

function Dashboard({ user, onLogout, busy, error }) {
  const [params, setParams] = useSearchParams();
  const tabs = [
    { role: "player", label: "My bookings" },
    { role: "owner", label: "Manage venues" },
    { role: "admin", label: "Admin review" },
  ];
  const allowedTabs = tabs.filter((tab) => user.roles.includes(tab.role));
  const selected = params.get("view");
  const view = user.roles.includes(selected) ? selected : "player";
  const { data, issue, refresh } = useResource(
    view === "player" ? "/bookings" : null,
  );
  return (
    <section className="inner-page content-width workspace">
      <div className="workspace-bar">
        <div>
          <span className="eyebrow">{user.email}</span>
          <h1>
            Hello, <span>{user.name}.</span>
          </h1>
        </div>
        <form onSubmit={onLogout}>
          <Button type="submit" variant="secondary" disabled={busy}>
            Sign out
          </Button>
        </form>
      </div>
      {error && <p role="alert">{error}</p>}
      <nav aria-label="Account tools" className="workspace-tabs">
        {allowedTabs.map(({ role, label }) => (
          <button
            key={role}
            aria-pressed={view === role}
            onClick={() => setParams(role === "player" ? {} : { view: role })}
          >
            {label}
          </button>
        ))}
      </nav>
      {view === "player" ? (
        <>
          <div className="workspace-bar">
            <h2>My bookings</h2>
            <Button to="/venues">Find a ground ↗</Button>
          </div>
          {issue ? (
            <p role="alert">{issue}</p>
          ) : data ? (
            <BookingList bookings={data.bookings} refresh={refresh} />
          ) : (
            <p>Loading bookings…</p>
          )}
          {!user.roles.includes("owner") && !user.roles.includes("admin") && (
            <Link className="text-button" to="/partner">
              Own a venue? Apply to list it →
            </Link>
          )}
        </>
      ) : (
        <Management key={view} role={view} />
      )}
    </section>
  );
}
