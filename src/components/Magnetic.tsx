"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The control is pulled toward the cursor before the cursor reaches it.
 *
 * The wrapper is never transformed, so its box stays a true reference for the
 * distance; the child moves. The pull is quick and the release is slow, which
 * is what makes it read as weight rather than as a jitter. Fine pointers only,
 * and never when reduced motion is asked for.
 */
export default function Magnetic({
  children,
  padding = 90,
  strength = 3.2,
  limit = 20,
  className = "",
}: {
  children: ReactNode;
  /** How far outside the box the pull starts, in px. */
  padding?: number;
  /** The element moves 1/strength of the cursor's offset. Below 1 it would
   *  throw the control across the page, so it is floored at 1. */
  strength?: number;
  /** The furthest the control may travel from its own box, in px. */
  limit?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const inner = el?.firstElementChild as HTMLElement | null;
    if (!el || !inner) return;
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      ).matches
    )
      return;

    // a magnet nudges; it never relocates. Whatever is passed in, the pull
    // stays small and bounded.
    const pull = Math.max(1, strength);
    const cap = Math.max(0, limit);

    inner.style.willChange = "transform";
    let active = false;
    let raf = 0;
    let mx = 0;
    let my = 0;

    function update() {
      raf = 0;
      const r = el!.getBoundingClientRect();
      const dx = mx - (r.left + r.width / 2);
      const dy = my - (r.top + r.height / 2);
      const inside =
        Math.abs(dx) < r.width / 2 + padding && Math.abs(dy) < r.height / 2 + padding;
      if (inside) {
        if (!active) {
          active = true;
          inner!.style.transition = "transform 300ms cubic-bezier(0.2, 0.7, 0.3, 1)";
        }
        let ox = dx / pull;
        let oy = dy / pull;
        // clamp radially, so the direction of the pull survives the cap
        const reach = Math.hypot(ox, oy);
        if (reach > cap) {
          ox = (ox / reach) * cap;
          oy = (oy / reach) * cap;
        }
        inner!.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
      } else if (active) {
        active = false;
        inner!.style.transition = "transform 600ms cubic-bezier(0.2, 0.9, 0.2, 1)";
        inner!.style.transform = "translate3d(0,0,0)";
      }
    }

    function onMove(e: PointerEvent) {
      mx = e.clientX;
      my = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [padding, strength, limit]);

  return (
    <span ref={wrap} className={`magnet ${className}`}>
      {children}
    </span>
  );
}
