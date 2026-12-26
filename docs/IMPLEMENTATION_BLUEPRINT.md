# TurfMe — reference-driven MERN blueprint

> **Approved redesign implemented, 29 October:** The screenshot's three-card section is now an interactive, responsive Search/Book/Play Tabs playbook. The enlarged fixed header overlays the hero and gains a smoked-glass surface on scroll; mobile navigation uses a shadcn/ui Sheet. The team illustration reveals once when the artwork itself enters view, then remains stationary. Native scrolling, reduced-motion support, full-width backgrounds, and the hero's bottom-aligned green banner are preserved. See [SHADCN.md](SHADCN.md) for the manual component integration. The original reconstruction notes below describe the earlier baseline.

## Scope and reference mapping

The three supplied images are desktop crops of one landing page, not three separate pages. They anchor the new design. The user has now selected MongoDB, Express, React, and Node.js, superseding the earlier undecided stack. This iteration implements the reference landing page and its discovery, partner, and contact entry points; it does not silently claim the entire earlier booking/admin architecture has been implemented.

| Reference | Native dimensions | Target                                                                                                |
| --------- | ----------------- | ----------------------------------------------------------------------------------------------------- |
| 134526    | 1192 × 786        | Header and full hero; two columns, diagonal green band, monochrome player, vertical outline lettering |
| 134535    | 1227 × 488        | Three Search / Book / Play cards, equal width, large gaps and generous section padding                |
| 134546    | 1185 × 667        | Complete Your Team feature with two-player ink artwork and right-side outline lettering               |

TurfMe replaces the reference brand. Lahore replaces India in body copy. Community counts are not presented as verified business statistics. The reference's typography, hierarchy, major copy, card structure and artwork placement are retained as closely as possible.

## Sampled style guide

Flat-region pixel sampling yields these observed colors:

- Page background: **#141316** (RGB 20, 19, 22).
- Feature-card surface: **#1A1A1A**.
- Hero green stripe: **#3BA862** (RGB 59, 168, 98).
- Hero dark surface: **#161819**, with a restrained green glow behind the athlete.
- Primary text: **#FFFFFF**; subdued copy approximately **#8B8B95**.
- Borders: approximately **#29292D**; muted button surface approximately **#222426**.

Typography is **Plus Jakarta Sans**, a Google Font chosen as a close geometric match; the original font cannot be identified exactly from raster screenshots. Main hero heading: approximately 56px / 1.17 at 1192px width, weight 800. Team heading: approximately 80px / 1.2. Body: 12–14px / 1.55. Nav: 11–12px. Buttons: 13px, weight 600.

Geometry: outer frame about 12px from viewport edge; 24px top corners; content gutters about 6.5%; header about 80px tall; hero about 700px at reference width; step cards about 322 × 296px with 50px gaps; team section about 660px high. These are screenshot measurements, not guarantees of the original CSS values. Responsive rules interpolate from this desktop anchor rather than shrinking a fixed canvas.

Mobile (360/390px): menu disclosure, stacked hero copy/art, readable slanted stripe, stacked step cards, stacked team copy/art. Tablet (768px): reduced art footprint and gutters, retained desktop hierarchy where it fits. No horizontal page overflow. Text and controls remain semantic HTML.

## React hierarchy

```text
App
└── UIProvider (shared dialog state)
    ├── ScrollToTop
    ├── SiteLayout
    │   ├── SiteHeader → Brand, Navigation, mobile disclosure
    │   ├── Routes
    │   │   ├── HomePage
    │   │   │   ├── HeroSection → AthleteArtwork, TrustBadge, SocialRail
    │   │   │   ├── HowItWorksSection → StepCard × data
    │   │   │   └── TeamSection
    │   │   ├── VenuesPage → filters, VenueCard × API data, loading/error/empty states
    │   │   ├── PartnerPage → validated venue application form
    │   │   ├── ContactPage → enquiry form
    │   │   └── NotFoundPage
    │   └── SiteFooter
    └── DialogHost → team information or ground enquiry
```

`components/` owns reusable UI and sections; `pages/` composes routes; `hooks/` owns fetching and form state; `context/` owns cross-page dialog state; `services/` owns HTTP; `data/` owns static copy and separately labeled demonstration data; `styles/` owns tokens and layout rules. No framework grid or UI kit is used.

## Dynamic content

- Navigation, steps, facility badges, and sport options map arrays with stable IDs.
- Venue results come from Express and MongoDB when configured. In development only, missing backend storage can fall back to clearly identified demo listings; production shows a real unavailable state.
- Filtering and sorting are server-side with validated queries. Date-dependent availability is reserved for the later reservation module; no fake live availability is advertised in this iteration.
- Contact/partner forms display success only after a database write. No local-success simulation or silent submission fallback.
- Team Learn More opens an accessible dialog explaining the future team feature; it does not create fictitious games or silently add that feature to the original release scope.

## MongoDB schemas and boundaries

| Collection       | Key fields                                                                        | Relations / important constraints                                                                                      |
| ---------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| User             | name, email, passwordHash, roles, accountStatus                                   | Unique normalized email; hash excluded from normal queries; admin never public-registerable                            |
| Venue            | owner, name, slug, area, address, description, images, amenities, status          | Owner → User; unique slug; only published records public                                                               |
| Ground           | venue, name, sport, hourlyRate, peakRate, openingHours, active                    | Venue → Venue; resource on which inventory is reserved                                                                 |
| Booking          | player, ground, startsAt, endsAt, priceSnapshot, reference, status, paymentStatus | Unique booking reference; exact-hour model; partial unique ground/start index for confirmed/completed/no-show bookings |
| Review           | booking, player, venue, rating, text, visibility                                  | Unique booking; server must verify completed owned booking and exclude self-reviews                                    |
| Enquiry          | name, email, phone?, type, message, venue?, status                                | Contact or ground enquiry; not publicly readable                                                                       |
| OwnerApplication | name, email, phone, venueName, area, sport, message, status                       | Private submission awaiting admin review                                                                               |

Booking schemas are supplied as integration foundations, not exposed reservation endpoints. A future booking service must coordinate reservations and owner blocks in a transaction and re-check opening hours and price. The unique index is not a substitute for those rules. Authentication, account recovery, admin workflows, reservations, and payment integrations are separate later implementations.

## Express route/controller map

Implemented public API:

```text
GET  /api/health                 health route (reports storage readiness)
GET  /api/venues                 venueController.listVenues
GET  /api/venues/:slug           venueController.getVenue
POST /api/enquiries             enquiryController.createEnquiry
POST /api/owner-applications    enquiryController.createOwnerApplication
```

Planned authenticated integration routes (not mounted):

```text
POST /api/auth/register, /login, /logout
GET  /api/auth/me
GET  /api/grounds/:id/availability?date=YYYY-MM-DD
POST /api/bookings                     authenticated player, validated final quote
GET  /api/bookings/mine                authenticated player
POST /api/bookings/:id/cancel          ownership + cancellation policy
POST /api/reviews                      completed-booking ownership
GET  /api/owner/venues                 approved owner
POST /api/owner/venues                 approved owner
PATCH /api/owner/venues/:id             resource ownership
POST /api/owner/grounds/:id/blocks      resource ownership + transactional inventory
GET  /api/admin/applications           provisioned admin
PATCH /api/admin/applications/:id      provisioned admin + audit event
```

Controllers validate boundaries and call Mongoose models; central middleware handles invalid JSON, Zod validation, service errors, not-found routes, rate limits, and unexpected errors without leaking stacks. Same-origin API via Vite proxy during development and Express static hosting in production avoids permissive CORS. Missing MongoDB produces a truthful 503 for data writes.

## Assets and fidelity limitations

The screenshots do not include separate athlete source files. `client/public/artwork/footballer.png` and `team.png` are transparent illustrations created with the built-in image tool using the relevant screenshots as visual references. These match pose and treatment approximately, not the exact original artwork. Layout is real HTML/CSS; the screenshots are not used as page backgrounds.

Generation briefs:

1. Isolated full-body grayscale footballer and hovering football, forward-moving pose from hero reference, generic unbranded kit, actual transparent alpha; exclude all UI and green band.
2. Two full-body monochrome ink footballers contesting a ball with white/gray brush splashes, pose matching team reference, transparent alpha; exclude UI and lettering.

Original assignment images, ZIP, and legacy database are preserved. The legacy SQLite file is not imported into MongoDB.
