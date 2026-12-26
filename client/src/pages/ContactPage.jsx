import { MapPin, ArrowUpRight } from "lucide-react";
import Button from "../components/ui/Button.jsx";
import FormFeedback from "../components/ui/FormFeedback.jsx";
import useSubmission from "../hooks/useSubmission.js";
import { sendEnquiry } from "../services/api.js";

export default function ContactPage() {
  const form = useSubmission(sendEnquiry);
  return (
    <section className="inner-page content-width form-page">
      <div className="form-page__intro">
        <span className="eyebrow">Good games start with a conversation.</span>
        <h1>
          Let’s <span>talk turf.</span>
        </h1>
        <p>
          A booking question, a ground to share, or just an idea? We’re all
          ears.
        </p>
        <div className="contact-location">
          <MapPin size={18} />
          <span>
            Lahore, Pakistan
            <br />
            <small>For the players. For the owners. For the game.</small>
          </span>
        </div>
        <div className="mini-pitch" aria-hidden="true">
          <span />
          <i />
        </div>
      </div>
      <form className="form-panel" onSubmit={form.onSubmit}>
        <h2>Drop us a message</h2>
        <p>Tell us what’s on your mind.</p>
        <div className="form-row">
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              placeholder="Full name"
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              autoComplete="email"
              type="email"
              required
              maxLength={200}
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label>
          Phone <small>(optional)</small>
          <input
            name="phone"
            autoComplete="tel"
            type="tel"
            maxLength={30}
            placeholder="03XX XXXXXXX"
          />
        </label>
        <label>
          Your message
          <textarea
            name="message"
            rows={5}
            minLength={10}
            maxLength={3000}
            required
            placeholder="How can we help?"
          />
        </label>
        <FormFeedback
          {...form}
          message="Your message has been saved. Thank you for getting in touch."
        />
        <Button type="submit" disabled={form.pending}>
          {form.pending ? "Sending…" : "Send Message"}
          <ArrowUpRight size={16} />
        </Button>
      </form>
    </section>
  );
}
