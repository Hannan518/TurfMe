# TurfMe in 10 minutes

Open LAB3 in VS Code. Run `npm run dev` once in its terminal and open [the homepage](http://127.0.0.1:5173/). Press Ctrl+Shift+V to preview this guide. Use Ctrl+P to find files by name.

## 1. How does text reach the screen?

Follow one heading. Each link opens the actual source.

1. [index.html](client/index.html) gives React an empty box called `root`.
2. [main.jsx](client/src/main.jsx) puts `<App />` inside that box. It also loads the CSS and makes login and dialog information available across pages.
3. [App.jsx](client/src/App.jsx) matches the URL to a page. The index route shows `<HomePage />` at /.
4. [SiteLayout.jsx](client/src/components/layout/SiteLayout.jsx) puts the selected page in `<Outlet />` between the header and footer.
5. [HomePage.jsx](client/src/pages/HomePage.jsx) puts three sections together. The first is `<HeroSection />`.
6. [HeroSection.jsx](client/src/components/home/HeroSection.jsx) contains “Book Your Game”. Change it to “Find Your Game”, save, look at the browser, then undo and save.

**Reading tip** — An import at the top tells you where a component comes from. Its tag inside the return tells you where it appears. Ctrl+click a component name to jump to its definition. Alt+Left takes you back.

## 2. How does one card become a list?

Open [VenuesPage.jsx](client/src/pages/VenuesPage.jsx) and search for `venues.map`.

```jsx
{venues.map((venue) => (
  <VenueCard key={venue._id} venue={venue} demo={demo} />
))}
```

- `venues` is the list returned by [useVenues.js](client/src/hooks/useVenues.js). Search filters come from the URL.
- `map` runs once per item. Three results give three cards.
- `venue={venue}` passes one item to [VenueCard.jsx](client/src/components/ui/VenueCard.jsx). The left side names a **prop**, the right side supplies its value.
- `{venue.name}` displays that item's name. The braces mean “use this JavaScript value here”.
- `key` lets React identify the same item after sorting. [pages.css](client/src/styles/pages.css) controls how many cards fit in a row.

**Try it** — Filter by DHA. Watch the URL and card count change. Clear the filter and explain why the same component still works.

## 3. What happens when I click Confirm booking?

1. [BookingPage.jsx](client/src/pages/BookingPage.jsx) — Find `onClick={confirm}`. React calls the function when you click. Find `async function confirm` to read what runs.
2. `setBusy(true)` tells React to show the waiting state. The function sends the chosen date, hour, price and ground ID through [api.js](client/src/services/api.js).
3. [accountRoutes.js](server/src/routes/accountRoutes.js) checks the signed-in player and directs POST /api/bookings to [reserve](server/src/controllers/bookings.js).
4. The server checks the time and price, then calls `Booking.create`. The [booking schema](server/src/models/index.js) defines the stored fields and prevents duplicate active reservations for one ground and hour.
5. The response contains a reference. `setReceipt` updates React **state**, so React shows the receipt. `setBusy(false)` ends the waiting state.

**Practice question** — What survives a refresh? The receipt on screen is temporary React state. The booking is saved in MongoDB. My bookings loads it again.

## 4. Where are the different users?

- [AccountContext.jsx](client/src/context/AccountContext.jsx) shares the signed-in user. [AccountPage.jsx](client/src/pages/AccountPage.jsx) filters the tabs according to their roles.
- [BookingList.jsx](client/src/components/ui/BookingList.jsx) displays reservations for players and owners. The player view supplies a refresh function and allows cancellation.
- [Management.jsx](client/src/pages/Management.jsx) shows owner tools or admin reviews. [management.js](server/src/controllers/management.js) handles the actual database changes.
- [useResource.js](client/src/hooks/useResource.js) is shared loading code. Its `useEffect` requests fresh data when the API path changes or refresh is called.

**Test yourself** — Close this guide. Find the heading, explain one venue card and trace the confirm button. Then use the [full viva guide](docs/VIVA_GUIDE.md) to rehearse the roles and questions.
