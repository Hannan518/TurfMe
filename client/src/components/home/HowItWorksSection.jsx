import { useState } from "react";
import useMediaQuery from "../../hooks/useMediaQuery.js";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
  CalendarDays,
  Clock3,
  Check,
  Ticket,
  ChevronRight,
} from "lucide-react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../ui/shadcn/tabs.jsx";
import Button from "../ui/Button.jsx";
import { demoVenues, sports, currency } from "../../data/site.js";

const journey = [
  {
    id: "search",
    title: "Find your ground",
    word: "Search",
    description:
      "Your sport. Your side of the city. A ground that feels right.",
  },
  {
    id: "book",
    title: "Make the hour yours",
    word: "Book",
    description: "Pick a time, see the price, and get the squad on board.",
  },
  {
    id: "play",
    title: "Bring your game",
    word: "Play",
    description: "Less back-and-forth. More moments worth showing up for.",
  },
];
const times = [16, 17, 18, 19];
const timeLabel = (hour) => `${hour % 12 || 12}:00 PM`;

export default function HowItWorksSection() {
  const compact = useMediaQuery("(max-width: 760px)");
  const [step, setStep] = useState("search");
  const [sport, setSport] = useState("Futsal");
  const [area, setArea] = useState("");
  const [hour, setHour] = useState(18);
  const venue = demoVenues.find((v) =>
    v.grounds.some((g) => g.sport === sport),
  );
  const ground = venue.grounds[0];
  const matchesArea = !area || venue.area === area;
  const price = hour >= 18 ? ground.peakRate : ground.hourlyRate;
  const tomorrow = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    weekday: "short",
  }).format(new Date(Date.now() + 86400000));

  return (
    <section
      className="playbook-section"
      id="how-it-works"
      aria-labelledby="how-heading"
    >
      <div className="content-width">
        <Tabs
          value={step}
          onValueChange={setStep}
          orientation={compact ? "horizontal" : "vertical"}
          className="playbook"
        >
          <div className="playbook-guide">
            <div className="playbook-intro">
              <div>
                <span className="eyebrow">
                  <span className="status-dot" /> From the group chat to the
                  ground
                </span>
                <h2 id="how-heading">
                  Less planning.
                  <br />
                  <span>More playing.</span>
                </h2>
              </div>
              <p>
                Your next match shouldn’t take a hundred messages.
                <br className="desktop-break" /> Here’s how you get from “who’s
                in?” to kick-off.
              </p>
            </div>
            <TabsList className="journey-list" aria-label="How TurfMe works">
              {journey.map((item, i) => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className="journey-step"
                >
                  <span className="journey-number">0{i + 1}</span>
                  <span className="journey-words">
                    <span className="journey-title">
                      {item.word}
                      <ArrowUpRight size={19} />
                    </span>
                    <span className="journey-description">
                      {item.description}
                    </span>
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
            <Button
              to="/venues"
              variant="secondary"
              className="playbook-explore"
            >
              Explore Grounds <ArrowRight size={17} />
            </Button>
          </div>
          <div className="playbook-stage">
            <div className="preview-toolbar">
              <span className="preview-brand">
                <span className="status-dot" /> TURFME / PLAYBOOK
              </span>
              <span className="preview-label">Illustrative preview</span>
            </div>
            <TabsContent value="search" className="playbook-panel">
              <div className="preview-heading">
                <span className="preview-kicker">01 / DISCOVER</span>
                <h3>
                  Your kind of game.
                  <br />
                  Closer than you think.
                </h3>
              </div>
              <div className="preview-filters">
                <label>
                  <MapPin size={15} />
                  <span className="sr-only">Preview area</span>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">All Lahore</option>
                    {["DHA", "Johar Town", "Gulberg"].map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <Search size={15} />
                  <span className="sr-only">Preview sport</span>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value)}
                  >
                    {sports.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              {matchesArea ? (
                <div className="preview-venue">
                  <img
                    src={venue.image}
                    alt="Illustrative sports ground"
                    loading="lazy"
                  />
                  <div className="preview-venue-copy">
                    <span className="preview-sport">
                      {sport} · {venue.area}
                    </span>
                    <h4>{venue.name}</h4>
                    <span className="preview-venue-price">
                      From <strong>{currency(ground.hourlyRate)}</strong> / hour
                    </span>
                    <button
                      className="preview-text-action"
                      onClick={() => setStep("book")}
                    >
                      Try slot selection <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="preview-empty">
                  <MapPin size={24} />
                  <p>
                    No {sport.toLowerCase()} example in {area}.
                  </p>
                  <button className="text-button" onClick={() => setArea("")}>
                    Show all areas
                  </button>
                </div>
              )}
              <span className="preview-footnote">
                Real grounds. Clear prices. A simpler way to play.
              </span>
            </TabsContent>
            <TabsContent value="book" className="playbook-panel">
              <div className="preview-heading">
                <span className="preview-kicker">02 / YOUR HOUR</span>
                <h3>
                  One hour.
                  <br />
                  All the possibilities.
                </h3>
              </div>
              <div className="preview-session">
                <div className="session-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <strong>{tomorrow}</strong>
                  <span>{venue.name}</span>
                </div>
                <span className="pkt-label">PKT</span>
              </div>
              <p className="slot-caption">Try a time for your match</p>
              <div className="preview-slots">
                {times.map((t) => (
                  <button
                    key={t}
                    onClick={() => setHour(t)}
                    className={hour === t ? "selected" : ""}
                    aria-pressed={hour === t}
                  >
                    {timeLabel(t)}
                    <small>{t >= 18 ? "Peak" : "Off-peak"}</small>
                  </button>
                ))}
              </div>
              <div className="preview-total">
                <span>
                  <Clock3 size={15} /> 1 hour · Pay at venue
                </span>
                <strong>{currency(price)}</strong>
              </div>
              <Button onClick={() => setStep("play")}>
                See the match plan <ArrowRight size={16} />
              </Button>
              <span className="preview-footnote">
                An example only—this doesn’t reserve a slot.
              </span>
            </TabsContent>
            <TabsContent value="play" className="playbook-panel">
              <div className="preview-heading">
                <span className="preview-kicker">03 / GAME ON</span>
                <h3>
                  The plan is set.
                  <br />
                  Bring your best.
                </h3>
              </div>
              <div className="match-ticket">
                <div className="ticket-top">
                  <span>
                    <Ticket size={17} /> YOUR MATCH PLAN
                  </span>
                  <Check size={18} />
                </div>
                <h4>{venue.name}</h4>
                <p>
                  <MapPin size={14} />
                  {venue.area}, Lahore · {sport}
                </p>
                <div className="ticket-details">
                  <div>
                    <small>MATCH DAY</small>
                    <strong>{tomorrow}</strong>
                  </div>
                  <div>
                    <small>KICK-OFF</small>
                    <strong>{timeLabel(hour)}</strong>
                  </div>
                  <div>
                    <small>YOUR SESSION</small>
                    <strong>1 hour</strong>
                  </div>
                  <div>
                    <small>VENUE RATE</small>
                    <strong>{currency(price)}</strong>
                  </div>
                </div>
                <div className="ticket-bottom">
                  <span className="ticket-barcode" aria-hidden="true" />
                  <span>
                    GOOD PEOPLE.
                    <br />
                    GREAT GAMES.
                  </span>
                </div>
              </div>
              <span className="preview-footnote">
                Illustrative match plan · No reservation has been made.
              </span>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </section>
  );
}
