"use client";

import { useEffect } from "react";

/**
 * One observer for the whole page's scroll choreography.
 *
 * Anything marked `data-reveal` rises into place the first time it reaches
 * the viewport. Siblings that share a parent and arrive together are offset
 * from each other, so a row of cards lands as a run rather than all at once.
 * An element can set its own delay with `--d`. Only `opacity` and `transform`
 * move; under reduced motion everything is simply shown.
 */
export default function RevealScope() {
  useEffect(() => {
    const items = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
    );
    if (!items.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }

    // position among the siblings that reveal together, for the stagger
    const seen = new Map<Element, number>();
    items.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      const n = seen.get(parent) ?? 0;
      seen.set(parent, n + 1);
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", `${Math.min(n, 7) * 70}ms`);
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
