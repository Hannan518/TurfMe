# TurfMe: proposed product and application architecture

**Status:** product architecture accepted in principle; some booking-policy decisions remain open.

**29 October implementation update:** The user supplied three new design screenshots and explicitly selected the MERN stack. See [IMPLEMENTATION_BLUEPRINT.md](IMPLEMENTATION_BLUEPRINT.md) for the resulting screenshot reconstruction, React component hierarchy, MongoDB schema foundations, Express routes, and current implementation scope. The stack is now MongoDB, Express, React, and Node.js; earlier alternative-stack suggestions below are historical proposals. The new instruction authorizes the reference frontend and API/schema foundation, not a claim that all player, owner, and admin product modules are finished.

This document defines what the product will do before any new interface or backend is built. All recommendations below are proposals, not approved requirements or completed features.

## 1. Product purpose

TurfMe helps players in Lahore find a suitable sports ground, select an available hourly slot, and manage their reservation. It helps venue owners list their facilities, control availability and prices, and manage bookings. A platform administrator maintains listing quality and handles platform-level issues.

The initial sports are futsal, cricket, and padel. The initial city is Lahore. Prices are displayed in PKR and schedules use Pakistan Standard Time (`Asia/Karachi`).

### The three main user journeys

1. **Player:** discover a ground → inspect facilities and price → select a date and time → confirm → attend → review.
2. **Owner:** create a venue → add its bookable grounds → submit for approval → manage hours, prices, reservations, and closures.
3. **Admin:** review submitted venues → publish or return them for changes → moderate platform activity and handle support.

Success means a player can reserve the right ground at a clear price, an owner can trust the schedule, and two people cannot reserve the same ground for the same time.

## 2. Shared terminology

| Term | Meaning | Example |
|---|---|---|
| Venue | A physical business/location with an address, owner, facilities, and photos | A sports complex in DHA |
| Ground / court | An independently bookable playing space inside a venue | Futsal Ground A or Padel Court 2 |
| Slot | One hour on one ground on a particular date | Padel Court 2, 25 October, 7–8 PM |
| Booking | A player's confirmed reservation of a slot | Booking PP-123456 |
| Availability block | An owner-created closure of a ground for maintenance or another reason | Ground A closed from 3–4 PM |

**Recommended inventory model:** one venue can contain multiple grounds. Bookings belong to grounds, not just venue names. This lets two padel courts operate simultaneously while preventing the same court from being double-booked. A venue with only one turf simply has one ground.

For the first version, each ground has one sport. A multi-sport venue can have multiple grounds. Sharing a single physical ground across several sports can be added later with shared inventory rules.

## 3. Roles and responsibilities

### Guest — public access

- View the homepage, about, services, and contact information.
- Search and filter published venues and grounds.
- View venue details, facilities, photos, public reviews, prices, and available slots.
- Choose a tentative slot; sign-in is required to confirm it.
- Create a player account or apply to become an owner.
- Submit a contact enquiry.

A guest cannot see customer information, confirm a booking, leave a review, or access management pages.

### Player — personal booking account

- Register, sign in, sign out, and edit their own profile.
- Browse and reserve published grounds.
- Review the final date, time, ground, and total before confirmation.
- Receive a booking reference and view confirmation details.
- View their own upcoming, past, and cancelled bookings.
- Cancel an eligible upcoming booking after a confirmation step.
- Review a completed session once.
- See booking updates and cancellation reasons in their account.

Players cannot edit venue availability or prices, see other players' bookings, mark payments received, or approve their own reviews through an admin function.

### Venue Owner — manages their own facilities

- Complete an owner profile and create a venue draft.
- Add and edit venue information: address, area, description, facilities, photos, and contact details.
- Add the venue's independently bookable grounds and assign each a sport.
- Submit a venue for admin approval and respond to requested changes.
- Set each ground's opening schedule, hourly rates, and peak-hour periods.
- View their own grounds' calendars, reservations, and relevant customer contact details.
- Block and unblock unbooked slots for maintenance or closures.
- View booking value, recorded collections, booking counts, and occupancy.
- Record payment collected at the venue.
- Mark a finished session as completed or a missed session as no-show.
- Cancel a reservation only through an explicit cancellation action with a reason; the player sees the update.
- Pause a ground for future bookings without silently deleting existing reservations.

Owners cannot manage another owner's grounds, approve their own venue, change an existing reservation's agreed price, or overwrite an occupied slot with a block.

**Role combination:** an owner may also book as a player. The same account can have player capability plus approved owner capability. The UI will offer a clear switch between personal bookings and venue management; switching views never changes permissions.

### Platform Admin — platform operations

- Review owner applications and venue submissions.
- Approve, request changes, reject, suspend, or restore listings, with recorded reasons.
- View platform-wide venues, accounts, booking records, and support enquiries.
- Suspend or restore accounts for misuse.
- Handle booking complaints and exceptional cancellations with a recorded reason.
- Moderate reviews that violate platform rules; retain a moderation record.
- Maintain allowed areas, sports, and facility categories.
- View platform activity and an audit trail of privileged actions.

Admin accounts are provisioned separately. Public registration cannot grant admin permissions. Admins cannot view plaintext passwords or silently rewrite booking histories.

## 4. Permission matrix

“Own” means records belonging to the signed-in account or to a venue they manage. Backend checks will enforce these permissions regardless of which UI is displayed.

| Action | Guest | Player | Owner | Admin |
|---|---|---|---|---|
| Browse published venues, rates, and slots | Yes | Yes | Yes | Yes |
| Confirm a personal booking | No | Yes | Yes, as player | If granted player capability |
| View personal booking history | No | Own | Own | Authorized support access |
| Cancel a personal booking | No | Own, within policy | Own, as player | Exceptional support action |
| Write a review | No | Own completed session | Own completed session, except own venue | No special bypass |
| Create venue drafts | No | Apply for owner access | Own | Operational management |
| Edit a venue's grounds, hours, prices | No | No | Own | Audited correction |
| View venue customer bookings | No | No | Own venue | Authorized support access |
| Block or reopen slots | No | No | Own unbooked slots | Audited support action |
| Record payment collection | No | No | Own venue booking | Audited correction |
| Approve or suspend listings | No | No | No | Yes |
| Moderate reviews / handle contact inbox | No | No | No | Yes |

## 5. First-version feature scope

### Public discovery

- Homepage presenting the service and routes into booking and owner onboarding.
- Venue/ground listing with search by name and area.
- Filters: Lahore area, sport, date, and hourly price range.
- Sorting: price ascending/descending and customer rating.
- Detail page: photos, address, facilities, ground options, prices, opening hours, reviews, and cancellation policy.
- Availability display with available, selected, booked, blocked, and past states.
- Empty, loading, validation, failure, and success states throughout.

When date and price filters are used together, a result must have an available slot within the price range on that date. A venue's cheapest unavailable hour must not make it appear bookable at that price. A card's “from” price must identify its basis clearly.

### Accounts and onboarding

- Player registration, sign-in, sign-out, and profile editing.
- Owner application, venue draft, and submission status.
- Admin-controlled approval of owner/listing access.
- Session handling and protected routes.
- Password recovery and verification screens designed during the frontend phase; actual delivery requires an email provider during backend work.

### Player bookings

- One ground and one hourly slot per booking initially.
- A booking summary and explicit final confirmation action.
- Pay at venue, with no online payment collection in the first release.
- Unique reference, confirmation screen, and persistent personal booking history.
- Upcoming/Past tabs with status filters for cancelled and no-show sessions.
- Cancellation confirmation with the applicable policy shown first.
- Review submission after the owner records the session as completed.

### Owner operations

- Dashboard showing today's reservations, booking value, recorded collections, and occupancy.
- Venue and ground create/edit forms.
- Weekly opening schedules and configurable peak-hour pricing.
- Calendar and list views of bookings.
- Availability blocks with reasons.
- Booking detail view with payment and attendance actions.
- Listing submission/approval status and requested changes.

### Admin operations

- Overview of venues, pending submissions, accounts, and booking activity.
- Owner/listing approval queue.
- Venue and account management.
- Booking lookup and support detail view.
- Contact enquiry inbox with open/resolved status.
- Review moderation and audit history.

### Later releases

- JazzCash, Easypaisa, cards, advance payments, refunds, and settlement.
- SMS, WhatsApp, and email booking notifications.
- Multi-hour or recurring bookings, team invitations, split payments, and tournaments.
- Promotions, memberships, loyalty points, and marketplace commission billing.
- Map-based search, favorites, recommendations, and additional cities.
- Owner staff accounts, delegated permissions, and richer business reports.

These features are excluded from the initial build unless added during architecture approval.

## 6. Booking and availability rules

### Recommended first-version policy

1. All schedules are interpreted in Lahore time. Store unambiguous start/end instants and display them in `Asia/Karachi`.
2. A slot lasts 60 minutes and starts on an hour boundary. A booking reserves exactly one ground.
3. A player can book a future slot up to 90 days ahead.
4. Selecting a slot does not reserve it. Availability is checked again at final confirmation.
5. Sign-in preserves the tentative selection, then returns the player to the booking summary. It must not submit the booking automatically.
6. The server calculates the price and saves a snapshot with the booking. Later price changes affect future reservations only.
7. Peak periods are configured per ground, use half-open time ranges, and align to hourly boundaries. Overlapping pricing periods are rejected.
8. A confirmed slot cannot be booked twice or blocked by an owner. Booking, cancellation, and blocking must use coordinated transaction rules.
9. Players can cancel free of charge before the slot starts. This is the proposed policy, subject to your approval.
10. Owner/admin cancellation requires a reason and creates a visible update for the player. Cancelling makes the hour bookable again only if the ground is still open and not blocked.
11. Completion and no-show actions are allowed only after the session ends. Cancellation is not a way to rewrite an already-completed session.
12. A review requires the player's own completed booking, is limited to one per booking, and cannot be written by an owner for their own venue.
13. Changing hours, suspending a listing, or closing a ground never silently removes existing bookings. Conflicts must be resolved through the booking cancellation process.
14. The first version supports same-day opening schedules, including closing at midnight. Overnight operation beyond midnight needs an explicit extension to the schedule model.

### Booking states

```mermaid
stateDiagram-v2
    [*] --> Confirmed: Valid slot successfully reserved
    Confirmed --> Cancelled: Eligible cancellation with actor/reason
    Confirmed --> Completed: Owner confirms session after its end
    Confirmed --> NoShow: Owner records missed session after its end
    Cancelled --> [*]
    Completed --> [*]
    NoShow --> [*]
```

An unsuccessful reservation attempt does not create a confirmed booking. A selected slot and an open confirmation dialog are frontend states, not reservations. Online payment states such as pending or expired will be designed when online payment is added.

### Payment records

- Booking status and payment status are separate.
- Initial payment states: due at venue and collected.
- Recording collection means an owner confirms receipt; the platform is not processing funds.
- Record amount, actor, time, and any correction. Do not silently edit a financial record.
- If a collected booking is cancelled, flag it for a manual adjustment/refund record. Do not claim that money was refunded automatically.

### Venue publication states

`Draft → Pending review → Published`

An admin may return a submission as `Changes requested` or `Rejected`. A published venue can be paused by its owner or suspended by an admin. Public discovery shows only published, active grounds. Material listing changes can require review; pricing and ordinary availability changes take effect immediately for new bookings.

## 7. Page architecture and navigation

| Area | Pages / views | Main responsibility |
|---|---|---|
| Public | Home, About, Services, Contact | Explain the service and direct visitors to booking or onboarding |
| Discovery | Browse venues/grounds; venue details | Compare grounds and select a session |
| Account | Sign in, Register, Forgot/Reset password, Profile | Account access and personal details |
| Booking | Booking summary, Confirmation, Booking detail | Final review, reservation result, status and policy |
| Player | My Bookings, Review form, booking updates | Manage personal sessions |
| Owner onboarding | Owner application, Venue draft wizard, Submission status | Get a venue ready for approval |
| Owner workspace | Overview, My Venues, Venue/Ground editor, Calendar, Bookings, Booking detail, Pricing & Hours, Profile | Operate the owner's facilities |
| Admin workspace | Overview, Approval queue, Venue review, Venues, Users, Bookings, Enquiries, Reviews, Audit log | Maintain platform quality and resolve issues |
| Shared | Access denied, Not found, Error/retry, Empty states | Clear recovery paths |

### Navigation approach

- Public navigation: brand, Explore Grounds, About, How It Works/Services, Contact, List Your Ground, account access.
- Signed-in player: public navigation plus My Bookings and profile menu.
- Owner: dedicated management navigation with an explicit link to personal/player view.
- Admin: dedicated administration navigation, isolated from public account registration.
- On mobile, navigation collapses into a menu; management tables become readable cards or deliberately scrollable tables. Booking actions remain accessible without covering content.

### Primary flows

```mermaid
flowchart LR
    Home --> Browse
    Browse --> Details[Venue and ground details]
    Details --> Select[Select date and slot]
    Select --> Auth{Signed in?}
    Auth -->|No| SignIn[Sign in or register]
    SignIn --> Summary[Review booking summary]
    Auth -->|Yes| Summary
    Summary --> Confirm[Confirm reservation]
    Confirm -->|Available| Success[Booking confirmation]
    Confirm -->|Taken or closed| Select
    Success --> MyBookings[My Bookings]
    MyBookings --> Cancel[Eligible cancellation]
    MyBookings --> Review[Review completed session]
```

```mermaid
flowchart LR
    Apply[Owner application] --> Draft[Venue and ground draft]
    Draft --> Submit[Submit for review]
    Submit --> Admin[Admin review]
    Admin -->|Changes requested| Draft
    Admin -->|Approved| Publish[Published listing]
    Publish --> Manage[Manage schedule and bookings]
```

## 8. Application modules

These are logical boundaries, not a commitment to a framework or a generated folder scaffold.

| Module | Owns | Depends on |
|---|---|---|
| Identity and access | Profiles, sessions, capabilities, owner approval | None of the booking UI |
| Venue catalogue | Venues, grounds, facilities, photos, listing publication | Identity and moderation |
| Availability and pricing | Opening schedules, peak periods, blocks, calculated slots and quotes | Grounds |
| Reservations | Confirmations, booking references, status transitions and cancellation | Identity, availability, pricing |
| Payment records | Pay-at-venue collection and adjustment history | Reservations |
| Reviews | Completed-session feedback and public rating aggregates | Reservations, moderation |
| Support and moderation | Enquiries, approvals, restrictions, review visibility | Identity, venues, reservations |
| Reporting | Booking counts, booking value, collection totals, occupancy | Read-only views of operational records |
| Notifications | In-app booking updates; future email/SMS adapters | Domain events from other modules |

### Proposed technical shape

Use a modular monolith for the first backend: one deployable API with clearly separated modules and a relational database. There is no current need for microservices, message queues, or separate services per role.

The frontend will use one shared component library and separate public, player, owner, and admin layouts. Business rules and authorization belong in the backend when that phase begins.

```mermaid
flowchart TB
    Public[Public and player UI] --> Adapter[Frontend service interfaces]
    Owner[Owner workspace] --> Adapter
    Admin[Admin workspace] --> Adapter
    Adapter --> Mock[Frontend phase: mock services]
    Adapter -. Backend phase .-> API[Authenticated API]
    API --> Modules[Identity / Venues / Availability / Bookings / Support]
    Modules --> DB[(Relational database)]
    Modules --> Media[Photo storage]
    Modules -. Later .-> Providers[Payment and notification providers]
```

**Proposed frontend choice:** React with TypeScript and Vite, with a custom design system and Bootstrap-compatible responsive grid. This is a recommendation, not a locked choice. If the course requires plain HTML/CSS/JavaScript or Bootstrap 5 specifically, use that requirement before selecting the framework.

**Backend choice:** select the language, framework, database, and hosting approach after frontend approval and confirmation of course/deployment requirements. PostgreSQL is a suitable candidate for durable relational bookings; no database or API code will be created now.

## 9. Conceptual data model

| Entity | Main information and relationships |
|---|---|
| User | Name, email, contact details, account status, authentication reference |
| UserRole / capability | Player capability, approved owner capability, separately provisioned admin capability |
| OwnerApplication | Applicant, business information, status, reviewer, reason, timestamps |
| Venue | Owner, name, address, Lahore area, description, publication status |
| Ground | Venue, sport, name, active/paused state; the actual bookable resource |
| VenuePhoto | Venue/ground, stored file reference, alt text, display order |
| Facility | Controlled facility names and venue associations |
| OpeningSchedule | Ground, weekday, operating period |
| PricingRule | Ground, applicable days, peak period, rate, effective dates |
| AvailabilityBlock | Ground, start/end, reason, creating actor |
| Booking | Player, ground, start/end, agreed price, reference, status, timestamps |
| BookingEvent | Booking, action, previous/new state, actor, reason, timestamp |
| PaymentRecord | Booking, amount, collection/adjustment action, actor, timestamp |
| Review | Unique completed booking, player, rating, text, visibility state |
| Enquiry | Sender details, message, status, assigned admin, timestamps |
| Notification | Recipient, event type, booking reference, read status |
| AuditEvent | Privileged action, actor, affected record, reason, timestamp |

### Relationships and invariants

- One owner can manage multiple venues; each venue has one owning account initially.
- One venue has multiple grounds; one ground has many bookings over time.
- One player has many bookings; one booking can produce at most one review.
- An active reservation uniquely occupies a ground's time interval.
- Schedule-derived availability excludes confirmed reservations and owner blocks.
- The database and transaction design must enforce booking conflicts, including requests arriving at the same time.
- Historical bookings retain their agreed time, price, and identifying venue/ground details even if the listing changes.
- Removing access or hiding a listing should preserve records needed for bookings and support.
- Ratings use visible reviews only. Dashboard values come from records, not decorative sample numbers in a connected app.

### Reporting definitions

- **Booking value:** sum of agreed prices for confirmed and completed bookings in the stated period; excludes cancellations and no-shows unless the report explicitly includes them.
- **Recorded collections:** total collected payments minus recorded adjustments in the stated collection period.
- **Occupancy:** reserved hours divided by bookable hours for the same grounds and dates. Exclude closures from bookable hours; show the chosen period.
- **Today's bookings:** clearly distinguish total, upcoming, completed, cancelled, and no-show counts.

## 10. Frontend design requirements for the next phase

The previous interface is rejected. Existing screenshots and layouts are not a design target.

After architecture approval:

1. Establish a fresh visual direction, navigation, content hierarchy, and wireframes for each role.
2. Review the key layouts—homepage, search, booking detail, owner workspace, and admin workspace—before expanding the complete UI.
3. Define reusable typography, color, spacing, input, button, card, badge, dialog, and table styles.
4. Build desktop and mobile versions of every important flow, including error and empty states.

The green/lime identity and sports photography are available as options from the earlier brief; their exact treatment remains open. No earlier layout should be reused by default.

### Frontend-only behavior

- Use fictional sample users, venues, grounds, bookings, and reviews.
- A development-only role selector can make each workspace reviewable.
- Mock services should support realistic loading, empty, conflict, validation, success, and failure scenarios.
- Mock booking state should be shared across player and owner views within the preview.
- Label the environment as a demonstration; do not imply real authentication, payment, email delivery, or durable server bookings.
- Keep mock data and service adapters separate from components so the backend can replace them later.

### Accessibility and responsiveness

- Target WCAG AA text contrast, keyboard access, semantic labels, visible focus, and understandable validation.
- Dialogs manage focus and can be dismissed appropriately.
- Slot states use text or icons as well as color.
- Respect reduced motion and provide useful image descriptions.
- Review at 360px mobile, 768px tablet, and 1440px desktop. Avoid horizontal page overflow.

## 11. Development phases and approval gates

| Phase | Deliverable | Completion / approval condition |
|---|---|---|
| 1. Architecture — current | This role, scope, workflow, data, and module proposal | User approves or revises architecture |
| 2. Frontend direction | Fresh wireframes and shared design direction | User approves key layouts |
| 3. Frontend build | All approved screens and interactive mock flows | User approves the frontend experience |
| 4. Backend design | Chosen stack, database schema, API contracts, permissions, deployment plan | User authorizes backend implementation |
| 5. Backend build | Accounts, catalogue, inventory, bookings, moderation, storage and integrations | Integration and access-control checks pass |
| 6. Release preparation | End-to-end checks, configuration, backups, deployment | User approves deployment target and release |

No implementation starts while phase 1 is awaiting approval. Completing the frontend does not automatically authorize starting the backend.

## 12. Acceptance criteria

### Frontend approval

- Each role has a clear navigation structure and can complete its intended mock journeys.
- A player can search, select a ground and time, review the total, confirm, inspect history, cancel, and review a completed session.
- An owner can draft a venue, add grounds, set hours/prices, view bookings, and block a free slot.
- An admin can review a submission, handle a support enquiry, and inspect a moderation action.
- Loading, failure, empty, and access-denied states are designed and reachable for review.
- Key flows work with keyboard navigation and on the agreed screen sizes.

### Backend acceptance later

- Unauthenticated and unauthorized requests cannot access another user's private records.
- Concurrent attempts for the same ground and time produce at most one successful booking.
- Owner blocking and player booking cannot both claim the same slot.
- The backend validates dates, schedules, prices, ownership, and state transitions.
- Cancellation releases inventory correctly and records the actor/reason.
- Existing booking prices survive subsequent pricing edits.
- Reviews require completed eligible bookings and cannot be duplicated.
- Listing suspension and schedule changes preserve and surface existing reservation conflicts.
- Saved data survives restarts, and report totals reconcile with source records.
- Payment and email success are reported only when the connected service actually succeeds.

## 13. Decisions proposed for approval

1. **Roles:** Guest, Player, Venue Owner, and Platform Admin; owners can also use player features.
2. **Inventory:** a venue can have multiple independently bookable grounds/courts.
3. **First release:** discovery, one-hour reservations, pay at venue, cancellations, reviews, owner management, and basic admin operations.
4. **Publication:** admin approval before a new venue becomes public.
5. **Cancellation:** free player cancellation until the session starts; owner/admin cancellations require reasons.
6. **Build order:** architecture approval → new visual direction → frontend with mock services → frontend approval → backend.
7. **Technology:** frontend and backend selections remain subject to any course constraints; no new stack is installed now.

Once approved, this document becomes the scope baseline. Changes can be recorded explicitly so new features do not enter the build accidentally.
