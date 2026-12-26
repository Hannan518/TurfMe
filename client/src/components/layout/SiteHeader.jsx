import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ArrowUpRight } from "lucide-react";
import { useAccount } from "../../context/AccountContext.jsx";
import Brand from "./Brand.jsx";
import Button from "../ui/Button.jsx";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "../ui/shadcn/sheet.jsx";
import { navigation } from "../../data/site.js";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const location = useLocation();
  const { user } = useAccount();
  const links = [
    ...navigation,
    { label: "Contact", to: "/contact" },
    { label: user ? "My account" : "Sign in", to: "/account" },
  ];
  useEffect(() => {
    setOpen(false);
  }, [location]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const wideScreen = window.matchMedia("(min-width: 1101px)");
    const onResize = () => {
      if (wideScreen.matches) setOpen(false);
    };
    wideScreen.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      wideScreen.removeEventListener("change", onResize);
    };
  }, []);
  const active = (to) =>
    to.includes("#")
      ? location.pathname === "/" && location.hash === to.slice(to.indexOf("#"))
      : location.pathname === to && !location.hash;

  return (
    <header
      className={`site-header ${scrolled || location.pathname !== "/" ? "has-surface" : ""}`}
    >
      <div className="content-width header-inner">
        <Brand />
        <nav className="site-nav" aria-label="Main navigation">
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${active(item.to) ? "is-active" : ""}`}
              aria-current={active(item.to) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button to="/venues" className="header-cta">
          Find a Ground <ArrowUpRight size={16} />
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="secondary"
              className="menu-toggle"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Get in the game.</SheetTitle>
              <SheetDescription>
                Your city. Your sport. Your next great match.
              </SheetDescription>
            </SheetHeader>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              {links.map((item, i) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  aria-current={active(item.to) ? "page" : undefined}
                >
                  <span>0{i + 1}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="sheet-footer">
              <Button to="/venues" onClick={() => setOpen(false)}>
                Find a Ground <ArrowUpRight size={16} />
              </Button>
              <Button
                to="/partner"
                variant="secondary"
                onClick={() => setOpen(false)}
              >
                List Your Venue
              </Button>
              <small>Made for the love of the game. Lahore, Pakistan.</small>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
