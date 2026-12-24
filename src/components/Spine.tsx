"use client";

import { useEffect, useRef } from "react";

/**
 * The machine does not stop with the hero.
 *
 * One wire runs the whole page, down the left gutter, with a station at every
 * section. The light sits at the reading line: everything the wire has already
 * carried is lit, everything below is dark, and a station flares as it passes.
 * Scroll is the current.
 *
 * The wire's waviness is a function of the document position, not of time, so
 * it is pinned to the page and not floating over it. One canvas, one rAF,
 * drawn only while the window is scrolling or settling. It is not drawn at all
 * on narrow screens, where there is no gutter to put it in, and it holds a
 * still frame under reduced motion.
 */

const MIN_WIDTH = 80 * 16; // px: below this there is no free gutter

export default function Spine() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const read = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
    const LIME = read("--color-accent", "#b1ea57");
    const SPARK = read("--color-spark", "#e2feb8");
    const RULE = read("--color-rule-2", "#2b4545");
    const BASE2 = read("--color-base-2", "#061a1a");

    function brush(colour: string) {
      const s = document.createElement("canvas");
      s.width = 96;
      s.height = 96;
      const c = s.getContext("2d");
      if (!c) return s;
      c.fillStyle = colour;
      c.fillRect(0, 0, 96, 96);
      const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.2, "rgba(255,255,255,0.6)");
      g.addColorStop(0.46, "rgba(255,255,255,0.24)");
      g.addColorStop(0.74, "rgba(255,255,255,0.06)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
      return s;
    }
    const GLOW = { lime: brush(LIME), spark: brush(SPARK) };

    /* The canvas has to be wide enough to hold the whole head glow, wander
       included, or the window's own edge cuts the light in half. */
    const WANDER = 6;
    const GLOW_R = 18;
    const EDGE = GLOW_R + WANDER;
    const PAD = EDGE * 2 + 20;
    let base = PAD / 2; // where the wire sits inside the canvas
    let wireRight = 0;
    let textLeft = 0;
    let vw = 0;
    let vh = 0;
    let left = 0;
    let stations: number[] = []; // document y of each section's head
    let docH = 0;
    let raf = 0;
    let live = false;
    let idleAt = 0;

    /** the wire wanders a little, as a function of where it is on the page */
    const wireX = (docY: number) => base + Math.sin(docY / 430) * WANDER;

    function measure() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      /* Ask the page where its text actually starts instead of deriving it
         from a container: the heading's own left edge is the one number that
         cannot be wrong, and the wire has to stay clear of it. */
      const probe = document.querySelector("main h1, main h2, main p");
      const contentLeft = probe
        ? probe.getBoundingClientRect().left + window.scrollX
        : 0;
      const want = contentLeft - (EDGE + 14);
      left = Math.max(0, Math.round(want - PAD / 2));
      base = Math.min(PAD - EDGE, Math.max(EDGE, want - left));
      // the wire's furthest excursion right, which must stay out of the column
      wireRight = left + base + WANDER + GLOW_R;
      textLeft = contentLeft;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(PAD * dpr);
      canvas!.height = Math.round(vh * dpr);
      canvas!.style.width = `${PAD}px`;
      canvas!.style.height = `${vh}px`;
      canvas!.style.left = `${left}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      docH = document.documentElement.scrollHeight;
      stations = [...document.querySelectorAll("main > section")].map((s) => {
        const r = s.getBoundingClientRect();
        return r.top + window.scrollY + 90;
      });
      canvas!.style.display =
        vw >= MIN_WIDTH && wireRight < textLeft - 6 ? "block" : "none";
    }

    function draw() {
      const top = window.scrollY;
      /* The light is where you are in the page, not where you are in the
         window: at the top of the document it sits at the top of the wire, at
         the bottom it sits at the bottom, and it travels the height of the
         window in between. Anything else starts the page half-read. */
      const span = Math.max(1, docH - vh);
      const p = Math.min(1, Math.max(0, top / span));
      const headDoc = p * docH;
      ctx!.clearRect(0, 0, PAD, vh);

      // the wire, dark below the reading line and lit above it
      for (const lit of [false, true]) {
        ctx!.beginPath();
        let started = false;
        for (let y = -16; y <= vh + 16; y += 5) {
          const docY = y + top;
          if (lit !== docY <= headDoc) {
            started = false;
            continue;
          }
          const x = wireX(docY);
          if (!started) {
            ctx!.moveTo(x, y);
            started = true;
          } else ctx!.lineTo(x, y);
        }
        ctx!.lineCap = "round";
        ctx!.strokeStyle = lit ? LIME : RULE;
        ctx!.globalAlpha = lit ? 0.6 : 1;
        ctx!.lineWidth = lit ? 1.8 : 1.4;
        ctx!.stroke();
        ctx!.globalAlpha = 1;
      }

      // the stations
      for (const docY of stations) {
        const y = docY - top;
        if (y < -40 || y > vh + 40) continue;
        const x = wireX(docY);
        const passed = docY <= headDoc;
        const near = 1 - Math.min(1, Math.abs(docY - headDoc) / 150);
        if (passed && near > 0.01) {
          ctx!.save();
          ctx!.globalCompositeOperation = "lighter";
          ctx!.globalAlpha = near * 0.5;
          ctx!.drawImage(GLOW.lime, x - GLOW_R, y - GLOW_R, GLOW_R * 2, GLOW_R * 2);
          ctx!.restore();
        }
        const s = 7;
        ctx!.beginPath();
        ctx!.roundRect(x - s, y - s, s * 2, s * 2, 3);
        ctx!.fillStyle = BASE2;
        ctx!.fill();
        ctx!.lineWidth = 1.4;
        ctx!.strokeStyle = passed ? (near > 0.3 ? SPARK : LIME) : RULE;
        ctx!.globalAlpha = passed ? 0.5 + near * 0.5 : 0.9;
        ctx!.stroke();
        ctx!.globalAlpha = 1;
      }

      // the light itself, sitting at the reading line
      const hx = wireX(headDoc);
      const hy = headDoc - top;
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      ctx!.globalAlpha = 0.5;
      ctx!.drawImage(GLOW.lime, hx - GLOW_R, hy - GLOW_R, GLOW_R * 2, GLOW_R * 2);
      ctx!.globalAlpha = 0.45;
      ctx!.drawImage(GLOW.spark, hx - 10, hy - 10, 20, 20);
      ctx!.restore();
    }

    function frame(now: number) {
      draw();
      if (now > idleAt) {
        live = false;
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    /* the spine only moves when the page does, so it stops costing anything
       half a second after the scroll settles */
    function wake() {
      idleAt = performance.now() + 500;
      if (live) return;
      live = true;
      raf = requestAnimationFrame(frame);
    }

    measure();
    draw();
    if (still) return;

    window.addEventListener("scroll", wake, { passive: true });
    const ro = new ResizeObserver(() => {
      measure();
      draw();
    });
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="spine" aria-hidden="true" />;
}
