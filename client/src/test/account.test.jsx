import { it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AccountProvider } from "../context/AccountContext.jsx";
import AccountPage from "../pages/AccountPage.jsx";
import BookingPage from "../pages/BookingPage.jsx";
import PartnerPage from "../pages/PartnerPage.jsx";
import { request } from "../services/api.js";
vi.mock("../services/api.js", () => ({ request: vi.fn() }));
afterEach(() => vi.resetAllMocks());

function renderAccount(path = "/account") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AccountProvider>
        <AccountPage />
      </AccountProvider>
    </MemoryRouter>,
  );
}
it("ignores a restricted dashboard link for a player", async () => {
  request.mockImplementation(async (path) =>
    path === "/auth/me"
      ? { user: { name: "Ali", roles: ["player"] } }
      : { bookings: [] },
  );
  renderAccount("/account?view=admin");
  expect(await screen.findByText("No bookings yet.")).toBeTruthy();
  expect(screen.queryByText("Admin review")).toBeNull();
  expect(request.mock.calls.map(([path]) => path)).not.toContain("/admin");
});

it.each([
  ["owner", "Manage venues", "My venues"],
  ["admin", "Admin review", "Owner applications"],
])(
  "takes an existing %s from Partner to the right dashboard",
  async (role, link, heading) => {
    const user = userEvent.setup();
    request.mockImplementation(async (path) => {
      if (path === "/auth/me")
        return { user: { name: "Ali", roles: ["player", role] } };
      if (path === "/" + role)
        return { venues: [], bookings: [], applications: [], enquiries: [] };
      throw new Error("Unexpected request " + path);
    });
    render(
      <MemoryRouter initialEntries={["/partner"]}>
        <AccountProvider>
          <Routes>
            <Route path="/partner" element={<PartnerPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Routes>
        </AccountProvider>
      </MemoryRouter>,
    );
    await user.click(
      await screen.findByRole("link", { name: new RegExp(link) }),
    );
    expect(await screen.findByRole("heading", { name: heading })).toBeTruthy();
  },
);
it("submits registration, displays the dashboard and logs out", async () => {
  const user = userEvent.setup();
  request.mockImplementation(async (path) => {
    if (path === "/auth/register")
      return {
        user: { name: "Sana", email: "sana@example.org", roles: ["player"] },
      };
    if (path === "/bookings") return { bookings: [] };
    return { user: null };
  });
  renderAccount();
  await user.click(await screen.findByText(/New here/));
  await user.type(screen.getByLabelText("Full name"), "Sana");
  await user.type(screen.getByLabelText("Email address"), "sana@example.org");
  await user.type(screen.getByLabelText("Password"), "test-password");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  expect(await screen.findByText("No bookings yet.")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(await screen.findByText(/New here/)).toBeTruthy();
});
it("preserves the selected hour through sign-in and sends the displayed price", async () => {
  const user = userEvent.setup();
  request.mockImplementation(async (path, options) => {
    if (path === "/auth/me") return { user: null };
    if (path === "/auth/login")
      return {
        user: { name: "Ali", email: "ali@example.org", roles: ["player"] },
      };
    if (path === "/venues/arena")
      return {
        data: {
          slug: "arena",
          name: "Arena",
          images: [],
          amenities: [],
          grounds: [{ _id: "g1", name: "Court A" }],
        },
      };
    if (path.startsWith("/grounds/"))
      return {
        slots: [
          { hour: 18, startsAt: "2030-05-01T13:00:00.000Z", price: 5000 },
        ],
      };
    if (path === "/bookings" && options.method === "POST")
      return { reference: "TM-TEST" };
    throw new Error("Unexpected request " + path);
  });
  render(
    <MemoryRouter initialEntries={["/book/arena?date=2030-05-01&hour=17"]}>
      <AccountProvider>
        <Routes>
          <Route path="/book/:slug" element={<BookingPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Routes>
      </AccountProvider>
    </MemoryRouter>,
  );
  expect(await screen.findByText(/hour is no longer available/)).toBeTruthy();
  await user.click(await screen.findByRole("button", { name: /6:00 PM/ }));
  expect(screen.queryByText(/hour is no longer available/)).toBeNull();
  await user.click(screen.getByText(/Sign in to confirm/));
  await user.type(screen.getByLabelText("Email address"), "ali@example.org");
  await user.type(screen.getByLabelText("Password"), "test-password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  await user.click(
    await screen.findByRole("button", { name: "Confirm booking" }),
  );
  expect(await screen.findByText("TM-TEST")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("status"));
  const call = request.mock.calls.find(
    ([path, options]) => path === "/bookings" && options.method === "POST",
  );
  expect(JSON.parse(call[1].body)).toEqual({
    ground: "g1",
    date: "2030-05-01",
    hour: 18,
    price: 5000,
  });
});
