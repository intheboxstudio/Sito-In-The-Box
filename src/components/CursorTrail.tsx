"use client";

import { useEffect, useRef } from "react";

/**
 * A soft wake of light under the pointer.
 *
 * Not a stroke: the trail is stamped from one blurred radial brush, laid down
 * additively along the path the hand took, so it has no edge anywhere and
 * reads as a lit smudge rather than a drawn line. Points carry the time they
 * were made and expire on their own, so the wake exists only while the hand
 * moves and is gone within half a second of it stopping.
 *
 * One canvas, one rAF, cleared and redrawn each frame; it never takes a
 * pointer event, and it is never created at all on touch or under reduced
 * motion.
 */

const LIFE = 560; // ms a point survives
const MAX_POINTS = 40;
const STEP = 20; // px between stamps along a segment, so fast moves stay joined
const JUMP = 420; // px: further than this is a teleport, not a stroke
const HEAD_R = 175; // px, the radius of the newest stamp
const TAIL_R = 26; // the wake narrows to this before it goes
const INK = 0.085; // alpha of a single stamp; the overlap builds the rest
/* if the browser cannot parse oklch() on a canvas context, this is the same
   lime in a form every engine takes */
const ACCENT_FALLBACK = "#c6f03c";

export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
      ).matches
    ) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const token = getComputedStyle(document.documentElement)
      .getPropertyValue("--color-accent")
      .trim();
    ctx.strokeStyle = "#000000";
    ctx.strokeStyle = token;
    const colour =
      ctx.strokeStyle === "#000000" && token !== "#000000" ? ACCENT_FALLBACK : token;

    /* The brush: the colour flooded flat, then masked by a radial alpha ramp.
       Masking rather than a colour gradient keeps this working whatever colour
       space the token is written in. */
    const brush = document.createElement("canvas");
    brush.width = 128;
    brush.height = 128;
    const bc = brush.getContext("2d");
    if (!bc) return;
    bc.fillStyle = colour;
    bc.fillRect(0, 0, 128, 128);
    const ramp = bc.createRadialGradient(64, 64, 0, 64, 64, 64);
    ramp.addColorStop(0, "rgba(255,255,255,1)");
    ramp.addColorStop(0.22, "rgba(255,255,255,0.62)");
    ramp.addColorStop(0.48, "rgba(255,255,255,0.26)");
    ramp.addColorStop(0.76, "rgba(255,255,255,0.07)");
    ramp.addColorStop(1, "rgba(255,255,255,0)");
    bc.globalCompositeOperation = "destination-in";
    bc.fillStyle = ramp;
    bc.fillRect(0, 0, 128, 128);

    const points: Array<{ x: number; y: number; t: number }> = [];
    let raf = 0;
    let w = 0;
    let h = 0;

    function resize() {
      // the wake is all soft gradient: device pixels buy it nothing and the
      // stamps are large, so it is drawn at 1x and left to scale up
      const dpr = 1;
      // clientWidth, not innerWidth: innerWidth counts the scrollbar and the
      // canvas would hang 15px past the page
      w = document.documentElement.clientWidth;
      h = window.innerHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onMove(e: PointerEvent) {
      points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (points.length > MAX_POINTS) points.shift();
    }

    function frame() {
      raf = requestAnimationFrame(frame);
      const now = performance.now();
      while (points.length && now - points[0].t > LIFE) points.shift();
      ctx!.clearRect(0, 0, w, h);
      if (points.length < 2) return;

      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";

      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1];
        const b = points[i];
        // 1 at the head, 0 at the tail: the wake widens a little and fades out
        const k = Math.max(0, 1 - (now - b.t) / LIFE);
        if (k <= 0.02) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > JUMP) continue;

        // the width falls faster than the light: a head with a tail, not a tube
        const r = TAIL_R + (HEAD_R - TAIL_R) * k * k;
        const n = Math.max(1, Math.round(d / STEP));
        ctx!.globalAlpha = k * k * INK;
        for (let s = 0; s < n; s += 1) {
          const t = s / n;
          const x = a.x + dx * t;
          const y = a.y + dy * t;
          ctx!.drawImage(brush, x - r, y - r, r * 2, r * 2);
        }
      }

      ctx!.restore();
      ctx!.globalAlpha = 1;
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="cursor-trail" />;
}
