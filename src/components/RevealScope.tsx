"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One observer for the whole page's scroll choreography.
 *
 * Anything marked `data-reveal` rises into place the first time it reaches
 * the viewport. Siblings that share a parent and arrive together are offset
 * from each other, so a row of cards lands as a run rather than all at once.
 * An element can set its own delay with `--d`. Only `opacity` and `transform`
 * move; under reduced motion everything is simply shown.
 *
 * This lives in the layout, which is mounted once for the whole visit, while
 * the pages under it come and go. Watching the route is therefore not a
 * refinement but the thing that makes it work at all: every page after the
 * first brings its own elements, and an observer set up on the first one has
 * never seen them. They would sit at opacity 0 for good, which is why coming
 * back to a page could leave it blank. A second observer catches anything
 * that arrives later still, within a page that is already open.
 */
export default function RevealScope() {
  const pathname = usePathname();

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* position among the siblings that reveal together, for the stagger */
    const seen = new Map<Element, number>();
    const stagger = (el: HTMLElement) => {
      const parent = el.parentElement;
      if (!parent || el.style.getPropertyValue("--d")) return;
      const n = seen.get(parent) ?? 0;
      seen.set(parent, n + 1);
      el.style.setProperty("--d", `${Math.min(n, 7) * 70}ms`);
    };

    if (still) {
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
        .forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );

    const watch = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => {
        stagger(el);
        io.observe(el);
      });
    };
    watch(document);

    /* Content that appears inside a page already open — a list that grows,
       a panel that mounts after its data — is observed the moment it lands.
       Adding a class is an attribute change, so this never sees its own work
       and cannot loop. */
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        for (const node of r.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches("[data-reveal]:not(.is-in)")) {
            stagger(node);
            io.observe(node);
          }
          watch(node);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
