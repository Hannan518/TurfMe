# TurfMe | Final viva rehearsal

## 1. Prepare before screen sharing

1. Open the **LAB3** folder in VS Code. It contains the root package.json, client and server. Run `npm run dev` once from the root terminal. Leave that terminal running. If it is already running, use the existing instance.
2. Open [TurfMe](http://127.0.0.1:5173/) and check [API health](http://127.0.0.1:5173/api/health). Look for `"storage":"connected"`. A page of sample cards alone does not prove MongoDB is connected.
3. For the default local demo, press Win+R and enter `%LOCALAPPDATA%\TurfMe`. Open `demo-accounts.json` privately. Sign in to the owner and admin accounts before presenting, then close the credentials file. Do not show passwords, cookies or the .env file.
4. Use separate sessions. Use Chrome normally for the player, Chrome Incognito for the demo owner and Edge for the admin. Ordinary tabs in one browser profile share a login. Use the same address in all three windows.
5. Prepare a fresh fictional player email, a unique venue name and a future date. Rehearsals save records, so use a different email or venue name next time. Check that the demo owner manages GreenLine before choosing it.

**Opening, about 20 seconds**

“Sir, TurfMe helps players in Lahore find a sports ground and reserve an available hour. The venue owner manages prices and reservations, and the admin reviews owners and listings. I’ll follow one booking through the system and then show the code that prevents two players from getting the same hour.”

## 2. Demonstrate the working system in 5 to 7 minutes

### Player | Make a reservation

1. Briefly show the home page. The Search, Book and Play section is an interactive example. Use **Find a Ground** or **Book Your Spot** for a real reservation.
2. Filter by **DHA** and **Futsal**. Click **Find grounds → GreenLine Futsal Arena → View Ground → Check availability**.
3. Pick tomorrow and compare two available hours before and after 6 PM. The initial GreenLine rates are Rs 3,500 and Rs 5,000. Use the current figures on screen if the owner has changed them.
4. Pick an available hour. Click **Sign in to confirm → New here? Create account**. Enter a name, a new email and a password of at least eight characters. Return to the selected hour and click **Confirm booking**. Payment is due at the venue.
5. Point out the **TM-** reference, price and time. Open **My bookings** and refresh. Keep the booking active until the owner has shown it.
6. In **Partner With Us**, apply for owner access using a distinctive name such as *Campus Five Arena*, a valid demo phone number, DHA and Futsal. Optionally submit “What are your weekend opening hours?” through **Contact**.

### Owner | Prove both sides see the same reservation

1. In the demo owner window, open **My account → Manage venues**. Refresh if it was open before booking.
2. Under **Venue reservations**, match the TM reference with the player's receipt. The owner sees bookings for grounds belonging to their venues.
3. For an optional price demonstration, note the original rate. Change the relevant rate by Rs 100 and click **Save rates**. Reopen availability to show the new price. The existing booking still shows the original amount. Restore the original rate after the demonstration.

### Admin | Approve a person, then publish a venue

1. In the admin window open **My account → Admin review → Owner applications**. Check the applicant, then click **Approve owner**. Under **Contact inbox**, resolve the test enquiry if you sent one.
2. Return to the original player's account and refresh. **Manage venues** now appears alongside **My bookings**. This account has permission to list a ground. Its application did not automatically create a public listing.
3. Open **Manage venues → + Submit a venue**. Enter *Campus Five Arena*, DHA, Futsal, *12 Demo Road, DHA*, “Floodlit futsal court with spectator seating”, Rs 3,000 hourly and Rs 4,500 peak. Click **Submit for review**. Show the pending status.
4. Refresh **Admin review → Venue submissions** and click **Publish** for that exact venue. Open **Find a Ground**, clear old filters and search for *Campus Five Arena*. The new venue is now public.
5. Finish in the player window. Open **My bookings → Cancel booking → Yes, cancel** on your demo reservation. Reopen the same ground and date. The released hour is available again. The cancelled record remains in history.

**Short version if time is limited** — Book a future hour, show the same reference in the demo owner's dashboard, submit a venue from that owner account, publish it as admin and find it publicly. Skip the owner application and price edit.

## 3. Show the code in the order a booking happens

Press Ctrl+P in VS Code to open a file. Use Ctrl+F for a function name and Ctrl+G for a line number. Start with the button your examiner just saw.

| Step | File and search term | What to explain |
| --- | --- | --- |
| 1 | [BookingPage.jsx](../client/src/pages/BookingPage.jsx) — `async function confirm` | React sends the ground ID, date, hour and displayed price. It also tracks waiting, errors and the confirmation receipt. |
| 2 | [api.js](../client/src/services/api.js) — `fetch` | The shared function prefixes /api, sends JSON and includes the same-origin session cookie. It turns unsuccessful responses into errors. |
| 3 | [vite.config.js](../client/vite.config.js) — `proxy` | During development, Vite on port 5173 forwards /api requests to Express on port 4000. |
| 4 | [app.js](../server/src/app.js) — `publicRoutes(storageReady)` | Express parses JSON, checks requests, mounts the API routes and formats errors. |
| 5 | [accountRoutes.js](../server/src/routes/accountRoutes.js) — `"/bookings"` | POST /api/bookings runs identity and player checks before it reaches reserve. GET on the same path lists the player's bookings. |
| 6 | [auth.js](../server/src/controllers/auth.js) — `identify` and `requireRole` | The session identifies the user. The role check determines which actions they may perform. |
| 7 | [bookings.js](../server/src/controllers/bookings.js) — `schedule`, `availability`, `reserve` | Compute future slots from opening hours in Lahore time. Exclude occupied hours when listing. On submission recalculate the price, take the player ID from the session and call Booking.create. |
| 8 | [models/index.js](../server/src/models/index.js) — `bookingSchema.index` | A unique index on ground and startsAt covers confirmed, completed and no-show records. Cancelled bookings are excluded. The database enforces uniqueness even for simultaneous requests. |
| 9 | [bookings.js](../server/src/controllers/bookings.js) — `res.status(201)` | Success returns a reference. A conflicting reservation returns 409. React displays the receipt or refreshes availability after a conflict. |

**Show a live request.** Press F12 → Network → Fetch/XHR, then change the date. Select the slots request and show the Response. During confirmation, select the POST to bookings. Show Payload and Response. Avoid login requests and cookie headers. A successful booking returns a reference. Open My bookings to show how a separate GET reads the saved data.

## 4. Frontend file map

Paths below start in `client/src` unless stated otherwise.

| File | Purpose |
| --- | --- |
| [client/index.html](../client/index.html) and [main.jsx](../client/src/main.jsx) | The HTML holds the root element. JavaScript mounts React, loads styles and enables browser routing. Use Vite to run JSX. |
| [App.jsx](../client/src/App.jsx) | Six routes for home, venues, booking by slug, account, partner and contact, plus a fallback for unknown URLs. Owner and admin are views inside Account. |
| components/layout/SiteLayout.jsx, SiteHeader.jsx, SiteFooter.jsx | Shared navigation, header and footer around the current page. |
| pages/HomePage.jsx and components/home/ | HeroSection contains the headline. AthleteArtwork layers the player image and stripe. HowItWorksSection runs the illustrative preview. TeamSection introduces the community concept. |
| [VenuesPage.jsx](../client/src/pages/VenuesPage.jsx) and [useVenues.js](../client/src/hooks/useVenues.js) | The filter form updates URL parameters. The hook requests matching venues. The page uses venues.map to display a card for each result. |
| components/ui/VenueCard.jsx, DialogHost.jsx and context/UIContext.jsx | A reusable card receives one venue through props. Shared UI state lets the dialog show the selected venue's details. |
| pages/AccountPage.jsx and context/AccountContext.jsx | Registration, login, logout, current user and dashboard tabs. The provider requests /api/auth/me when the application loads. |
| pages/BookingPage.jsx | Pick an hour, confirm and see the receipt. |
| components/ui/BookingList.jsx | Both dashboards display reservations here. The player can cancel an upcoming booking. |
| pages/Management.jsx | Owner forms, reservations and admin review queues. |
| hooks/useResource.js | Loads data from an API path and provides refresh after changes. |
| pages/ContactPage.jsx, pages/PartnerPage.jsx and hooks/useSubmission.js | HTML form controls collect values. The hook prevents the page reload, reads FormData, calls the submission function and tracks success or errors. |
| data/site.js and services/api.js | Static choices and sample data live in site.js. The API helper fetches live data. Cards display data, they do not store it. |

### If asked to change something live

| Request | Where to go |
| --- | --- |
| Change the main heading | components/home/HeroSection.jsx → search for “Book Your Game”. |
| Change the green or dark background | styles/tokens.css → --green, --background. The hero has its own radial gradient in styles/home.css under .hero. |
| Explain the overlay | In home.css, .outline-word--hero is behind .hero-inner. Inside .athlete-artwork, the absolutely positioned .pitch-stripe is skewed and layered with .hero-player. |
| Show Flexbox and Grid | home.css → .hero-actions uses flex for the buttons. .hero-inner uses Grid for text and artwork. pages.css → .venue-grid sets the card columns. |
| Change hover styling | global.css → .nav-link:hover and .nav-link:hover::after. For cards use pages.css → .venue-card:hover. Inspect the link in DevTools, choose :hov and tick :hover. |
| Change booking slot styling | styles/bookings.css → .slot-grid and the aria-pressed selector for the selected hour. |
| Change the hourly price | Use the owner's Save rates form for a specific ground. Editing a card only changes what is displayed. |
| Change when peak pricing starts | server/src/controllers/bookings.js → hour >= 18. Keep the explanatory text in BookingPage.jsx and Management.jsx consistent. Restart the backend after server edits. |

## 5. Backend and database

**Node.js** runs JavaScript outside the browser. **Express** handles HTTP requests. **MongoDB** stores documents. **Mongoose** defines schemas and lets the server query and validate those documents.

| Under server/src | Responsibility |
| --- | --- |
| index.js, config/env.js, localDatabase.js | Read configuration, connect to MongoDB and start the server. The local demo uses the turfme database and persistent WiredTiger storage under %LOCALAPPDATA%\TurfMe\mongo. |
| seed.js and demoAccounts.js | Create the initial fictional venues, grounds and local demo accounts. They are separate from player registration. |
| routes/publicRoutes.js and routes/accountRoutes.js | Match HTTP methods and URLs to controllers. Apply storage availability, identity and permission checks where needed. |
| controllers/venueController.js | Search published venues, join active grounds with $lookup, calculate minimum rates, sort and paginate. |
| controllers/enquiryController.js and validation.js | Validate form input and store contact messages or owner applications. Some controllers define their own Zod checks too. |
| controllers/auth.js | Registration, password verification, session creation, logout and role checks. |
| controllers/bookings.js | Availability, reservation, booking history and cancellation. |
| controllers/management.js | Owner dashboard, venue submission, price edits, admin queues and decisions. |
| models/index.js | Mongoose schemas, references, constraints and indexes. Schema definitions are code. The saved records live in MongoDB. |

**Draw these relationships if asked**

    User (owner) → Venue → Ground ← Booking → User (player)
    Session → User          OwnerApplication → User (applicant)
    Enquiry → optional Venue

A venue is a facility. A ground is the bookable pitch or court inside it. The current form adds one ground per venue submission. Each booking references one player and one ground by ObjectId. The booking stores startsAt, endsAt, priceSnapshot, reference, status and paymentStatus. A Review schema also exists, but the public review workflow is unfinished.

## 6. Rapid-fire questions

1. **Is this one page or multiple pages?** One React single-page application with six main routes and a fallback. React Router switches the content without a full reload.
2. **What is JSX?** HTML-like syntax inside JavaScript. React components return JSX. The build tools transform it into JavaScript.
3. **Props versus state?** A card receives its venue through props. State tracks information that changes, such as a pending request or receipt.
4. **What do useState and useEffect do?** useState stores a value between renders. useEffect runs after rendering to synchronize with something external, such as loading venues when filters change.
5. **Where does a blank email error come from?** The browser enforces required. The email input checks basic format. The server validates again with Zod because client checks can be bypassed.
6. **What does preventDefault do?** It stops normal form navigation so JavaScript can submit the values and show feedback without reloading.
7. **Why use a key in venues.map?** A stable venue ID lets React match a card with the same record when results change or reorder.
8. **What is an API?** A defined way for the browser to request data or actions from the server. GET reads, POST creates or triggers an action, and PATCH updates selected fields.
9. **Authentication versus authorization?** Authentication identifies a signed-in user. Authorization checks their role and whether they own the specific resource.
10. **Are passwords stored directly?** User records hold salted scrypt password hashes. The local demo credentials file is a separate convenience for fictional accounts. Keep it private.
11. **How does login survive refresh?** The browser sends an HTTP-only session cookie. The server checks its hashed token and expiry against Session and returns the current user. The session lifetime is seven days.
12. **What if a player types the admin URL?** The dashboard checks allowed roles. The Express middleware independently rejects unauthorized access, even if someone changes the visible buttons.
13. **Can an owner change another owner's price?** updateRates only matches a ground that belongs to a venue owned by the signed-in user.
14. **How does owner approval work?** The admin changes the linked OwnerApplication status to approved. includeOwnerRole checks the applicant's user ID and adds owner access when the user is loaded. A matching email alone is insufficient.
15. **What stops double booking?** The availability list hides taken hours. The database unique index handles simultaneous writes. Only one succeeds, and the conflicting request receives HTTP 409.
16. **What if someone changes the price in the browser?** The server recomputes the price from the stored ground rates and rejects a mismatch. priceSnapshot protects the amount on an existing booking.
17. **Does cancellation delete the booking?** No. The server checks the player, confirmed status and future start time, then sets status to cancelled. The slot becomes reusable.
18. **Where is CRUD?** Create a booking, read bookings and update prices or cancellation status. Cancellation is a status update. Logout deletes the session record.
19. **Is availability pushed live?** It is fetched when a schedule loads or refreshes. There is no WebSocket push. The server checks again on confirmation.
20. **How was this tested?** npm test runs frontend and API tests. npm run test:integration uses temporary MongoDB and submits two requests for the same slot. One returns 201 and one 409. npm run build checks the production bundle.

**Status codes to remember** — 200 success, 201 created, 400 invalid input, 401 sign-in required, 403 permission denied, 404 missing resource, 409 conflict, 503 storage unavailable.

**Closing** — “The current version handles hourly bookings, owner management and admin approvals. Players pay at the venue. Future improvements could include online payments, email reminders, password recovery, custom opening hours, photo uploads and team matching.”
