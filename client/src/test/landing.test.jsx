import { describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import HowItWorksSection from "../components/home/HowItWorksSection.jsx";
import SiteHeader from "../components/layout/SiteHeader.jsx";
import TeamSection from "../components/home/TeamSection.jsx";
import { UIProvider } from "../context/UIContext.jsx";

function renderPage(component) {
  return render(
    <MemoryRouter>
      <UIProvider>{component}</UIProvider>
    </MemoryRouter>,
  );
}

describe("landing page playbook", () => {
  it("keeps the selected sport and time as the user explores the journey", async () => {
    const user = userEvent.setup();
    renderPage(<HowItWorksSection />);
    await user.selectOptions(screen.getByLabelText("Preview sport"), "Padel");
    expect(
      screen.getByRole("heading", { name: "Gulberg Padel Club" }),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("button", { name: /Try slot selection/ }),
    );
    await user.click(screen.getByRole("button", { name: /4:00 PM/ }));
    expect(
      screen
        .getByRole("button", { name: /4:00 PM/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    await user.click(
      screen.getByRole("button", { name: /See the match plan/ }),
    );
    expect(screen.getByText("4:00 PM")).toBeTruthy();
    expect(screen.getByText(/No reservation has been made/)).toBeTruthy();
    expect(screen.getByText("Gulberg Padel Club")).toBeTruthy();
  });
  it("supports arrow-key tab navigation and an honest empty search state", async () => {
    const user = userEvent.setup();
    renderPage(<HowItWorksSection />);
    await user.selectOptions(screen.getByLabelText("Preview area"), "Gulberg");
    expect(screen.getByText(/No futsal example in Gulberg/)).toBeTruthy();
    const tab = screen.getByRole("tab", { name: /01/ });
    tab.focus();
    await user.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(
        screen.getByRole("tab", { name: /02/ }).getAttribute("aria-selected"),
      ).toBe("true"),
    );
    expect(screen.getByRole("tabpanel")).toBeTruthy();
  });
});

describe("glass navigation", () => {
  it("opens an accessible mobile sheet and restores trigger focus on Escape", async () => {
    const user = userEvent.setup();
    renderPage(<SiteHeader />);
    const trigger = screen.getByRole("button", { name: "Open navigation" });
    await user.click(trigger);
    expect(
      screen.getByRole("dialog", { name: "Get in the game." }),
    ).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
  it("adds a glass surface when scrolled and removes it at the top", () => {
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      writable: true,
      value: 0,
    });
    renderPage(<SiteHeader />);
    const header = screen.getByRole("banner");
    expect(header.className.includes("has-surface")).toBe(false);
    window.scrollY = 100;
    fireEvent.scroll(window);
    expect(header.className.includes("has-surface")).toBe(true);
    window.scrollY = 0;
    fireEvent.scroll(window);
    expect(header.className.includes("has-surface")).toBe(false);
  });
});

describe("one-time tackle entrance", () => {
  it("stays visible with reduced motion enabled", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    const { container } = renderPage(<TeamSection />);
    expect(
      container.querySelector("#community").hasAttribute("data-reveal-ready"),
    ).toBe(false);
  });
  it("reveals once and never reverses when the section leaves the viewport", () => {
    let notify;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback) {
          notify = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const { container, unmount } = renderPage(<TeamSection />);
    const section = container.querySelector("#community");
    expect(section.dataset.revealed).toBe("false");
    act(() => notify([{ isIntersecting: true, intersectionRatio: 0.1 }]));
    expect(section.dataset.revealed).toBe("false");
    act(() => notify([{ isIntersecting: true, intersectionRatio: 0.35 }]));
    expect(section.dataset.revealed).toBe("true");
    expect(disconnect).toHaveBeenCalled();
    act(() => notify([{ isIntersecting: false }]));
    expect(section.dataset.revealed).toBe("true");
    unmount();
    vi.unstubAllGlobals();
  });
});
