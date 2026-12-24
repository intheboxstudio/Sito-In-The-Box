"use client";

import { useEffect, useRef } from "react";

/**
 * A thin trail of light that follows the pointer and then goes.
 *
 * Points are stamped with the time they were made and expire on their own, so
 * the trail is drawn only while the hand is moving and dissolves within half a
 * second of it stopping: nothing sits under the cursor at rest. One canvas,
 * one rAF, cleared and redrawn each frame; it never takes a pointer event, and
 * it is never created at all on touch or under reduced motion.
 */

const LIFE = 460; // ms a point survives
const HEAD = 3.2; // px, the width at the newest point
const MAX_POINTS = 56;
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
    const stroke =
      ctx.strokeStyle === "#000000" && token !== "#000000"
        ? ACCENT_FALLBACK
        : token;

    const points: Array<{ x: number; y: number; t: number }> = [];
    let raf = 0;
    let w = 0;
    let h = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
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

      ctx!.lineCap = "round";
      ctx!.lineJoin = "round";
      ctx!.strokeStyle = stroke;

      for (let i = 1; i < points.length; i += 1) {
        const a = points[i - 1];
        const b = points[i];
        // 1 at the head, 0 at the tail: the trail narrows and fades as it ages
        const k = Math.max(0, 1 - (now - b.t) / LIFE);
        if (k <= 0.01) continue;
        // a wide, faint pass for the glow, then the bright core over it
        ctx!.globalAlpha = k * k * 0.16;
        ctx!.lineWidth = HEAD * 2.6 * k;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();

        ctx!.globalAlpha = k * k * 0.85;
        ctx!.lineWidth = HEAD * k;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }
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
