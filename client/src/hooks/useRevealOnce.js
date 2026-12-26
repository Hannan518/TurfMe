import { useEffect, useRef } from "react";

/** One entrance per mount; reading and scrolling never scrub the artwork. */
export default function useRevealOnce() {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer;
    function reveal() {
      element.dataset.revealed = "true";
      observer?.disconnect();
    }
    if (preference.matches || !("IntersectionObserver" in window)) return;
    element.dataset.revealReady = "true";
    element.dataset.revealed = "false";
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) reveal();
      },
      { threshold: 0.35 },
    );
    observer.observe(element.querySelector("[data-reveal-trigger]") || element);
    function preferenceChanged() {
      if (preference.matches) reveal();
    }
    preference.addEventListener("change", preferenceChanged);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", preferenceChanged);
      delete element.dataset.revealReady;
      delete element.dataset.revealed;
    };
  }, []);
  return ref;
}
