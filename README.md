# TurfMe

## Finals demo

Use Node 22.12+ and npm. Run `npm ci` for a fresh checkout, then `npm run dev` from LAB3. Open http://127.0.0.1:5173 once the API announces port 4000. Check http://127.0.0.1:5173/api/health for connected storage. Restart the command after server edits.

With no MONGODB_URI, the development command starts a loopback-only MongoDB process using WiredTiger. The initial Windows binary download is about 600 MB. It is cached for subsequent runs. The local database is saved under %LOCALAPPDATA%/TurfMe/mongo on Windows. Run one copy at a time. This is a development database for fictional data on a trusted machine. The local MongoDB process has no access control. Never expose its port or store real customer information there.

The first local start adds three fictional venues and writes random owner and admin demo logins to %LOCALAPPDATA%/TurfMe/demo-accounts.json on Windows. Keep this file private. Register your own player through Sign in. An explicit MONGODB_URI uses your configured server instead, with no automatic seeding or demo credentials. See the external setup below.

### Walkthrough

1. Open Find a Ground, View Ground, Check availability. Pick tomorrow and choose an hour. Sign in or create an account. Review the price and confirm. The homepage playbook stays an illustration.
2. Note the TM reference under My account. Refresh to demonstrate persistence. In a private window check that this ground no longer offers that hour. Cancel the upcoming booking and reload availability to see it return.
3. Open Partner With Us while signed in to apply for owner access. Use the local admin account in a separate browser session to approve the request under My account → Admin review. Refresh the player window for the new Manage venues tab.
4. Submit a venue with one ground, address, description and two rates. Publish the pending venue in Admin review. Search for it in the public catalogue. Owners can edit their rates and see their own reservations. The local demo owner already manages the three initial venues.
5. Submit a message through Contact and resolve it in the admin inbox.

### Rules and verification

- One-hour slots use Lahore time. New venues open daily at 8 AM and close at midnight. The peak rate starts at 6 PM. Payment is due at the venue. A booking retains the price agreed at confirmation.
- Express validates prices and dates, derives identity from an HTTP-only session cookie and checks roles. MongoDB enforces one active booking per ground and start time. An approved application grants owner access through its stored applicant ID. Older guest applications cannot grant access by email.
- Run `npm test`, `npm run test:integration`, `npm run build` and `npm run format:check`. The integration test uses a separate temporary MongoDB instance, including a simultaneous booking test.
- Scope excludes online payment, delivery of email, password recovery, team matching, photo uploads and custom schedules. The diagrams and original design documents include future features.
- Main client files are AccountPage.jsx, BookingPage.jsx, Management.jsx and AccountContext.jsx. See server/src/routes/accountRoutes.js and the auth, bookings and management controllers for API behavior.

## Original design notes

A React landing page reconstructed from the three supplied sports-design screenshots, plus an Express/MongoDB integration foundation. The earlier rejected interface has not been reused.

The approved landing-page redesign adds a fixed, transparent-to-glass header, larger navigation, a shadcn/ui mobile Sheet, and a Search/Book/Play Tabs playbook with interactive illustrative previews. The team artwork uses a single smooth entrance rather than scroll scrubbing. Native page scrolling remains intact and reduced-motion preferences disable the entrance. See [the shadcn integration notes](docs/SHADCN.md) for component provenance and configuration.

Read [the implementation blueprint](docs/IMPLEMENTATION_BLUEPRINT.md) for the screenshot measurements, style guide, React hierarchy, schemas, API map, asset briefs, and remaining integration boundaries. [The product architecture](docs/ARCHITECTURE.md) describes the broader player/owner/admin product; the finals walkthrough above describes the current scope.

## Run locally

Requires Node.js 22.12+ and npm.

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:5173**. The API runs on port 4000. The frontend proxies `/api` to Express.

Routes: `/`, `/venues`, `/partner`, `/contact`. The homepage has responsive navigation, the football hero, Search/Book/Play cards, and the Complete Your Team section. Team Learn More and venue cards open keyboard-accessible native dialogs.

## Connect an external MongoDB

Copy `.env.example` to `.env` in the project root, then set `MONGODB_URI` to a local MongoDB instance or your Atlas connection string. Do not commit `.env`.

```sh
npm run seed -w server
npm run dev
```

Seeding adds three fictional venues and their grounds without deleting existing records. It is disabled in production. The external seed owner has a random unusable password. Provision a trusted admin separately for an external database.

When the API runs without a database, it reports storage as unavailable and data endpoints return 503. In **development only**, venue browsing falls back to clearly labeled fictional listings. Contact and partner submissions always require a successful MongoDB write; they never show simulated success. There is no public endpoint to read enquiries or owner applications.

## Build and checks

```sh
npm test
npm run build
npm run format:check
```

Frontend tests cover playbook selections, keyboard tab navigation, mobile Sheet Escape/focus restoration, glass-header state, reduced motion, and one-time reveals. They run in JSDOM and do not establish pixel or viewport accuracy. API tests cover validation, submission persistence boundaries, failure responses, origin checks, public-record projections, schema duration rules, and index definitions. They use model stubs and local schema validation; they do not prove a connection to MongoDB or concurrent database writes.

For production, set `NODE_ENV=production`, `MONGODB_URI`, `PORT`, and the appropriate `HOST`, then run `npm start` after the build. Express serves `client/dist` and the API from one origin. Use HTTPS at the deployment ingress. Review reverse-proxy settings before deployment so trusted proxy information and rate limiting match the hosting environment.

## Structure

```text
client/
  public/artwork/     Generated athlete assets
  src/
    components/      Layout, homepage sections, UI primitives
    pages/           Homepage, discovery, contact, partner
    hooks/           Data fetching and form state
    context/         Shared dialog state
    services/        HTTP boundary
    data/            Static copy and separate demo fixtures
    styles/          Tokens, global, home and page styles
server/
  src/
    config/          Validated environment
    models/          Mongoose schema foundations
    controllers/     Public catalogue and form handlers
    routes/          Public API routes
  test/              API and schema checks
docs/                Architecture and reconstruction blueprint
```

## Scope and remaining work

- The original catalogue and forms now work alongside accounts, reservations and the role dashboards described above.
- Provided schema foundations: users, venues, grounds, bookings, reviews, enquiries, and owner applications.
- Future modules include team matching, payment providers and email delivery.
- Artwork is a generated approximation of the reference, not the original Behance source artwork. Plus Jakarta Sans is a close typography choice, not a verified identification of the original font. Source screenshots were not embedded as the webpage.
- Existing `images/`, the assignment ZIP, and `legacy-data/pitchpoint.db` are preserved. The legacy SQLite database is ignored by Git and is not imported into MongoDB.

Automated build and API checks are available. The current browser verification attempt was blocked by the browser tool's URL-detection safeguard, so visual comparison at the reference and mobile widths remains unverified.
