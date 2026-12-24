"use client";

import { useEffect, useRef } from "react";

/**
 * A soft light that follows the cursor across the whole page.
 *
 * It is one fixed layer under the content, moved with `translate3d` on a
 * single rAF, and it eases toward the pointer instead of snapping to it, so
 * the room lights where you are looking rather than tracking you. It never
 * takes a pointer event, it is off on touch and under reduced motion, and it
 * fades out while the pale band is on screen, where a glow would only muddy
 * the paper.
 */
export default function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!fine.matches) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight * 0.35;
    let x = tx;
    let y = ty;
    let shown = false;
    let raf = 0;

    function onMove(e: PointerEvent) {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
        el!.style.opacity = "1";
      }
    }

    function frame() {
      raf = requestAnimationFrame(frame);
      x += (tx - x) * 0.085;
      y += (ty - y) * 0.085;
      el!.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="spotlight" />;
}
