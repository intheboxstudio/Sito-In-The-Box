"use client";

import { useEffect, useRef } from "react";

/**
 * The one thing on the page that moves.
 *
 * Refract's `glass` dial: sun through a glazed window. Bands of light fall at a
 * low angle, their edges split warm and cool by the pane, and a prism's fan
 * crosses the patch. A band takes 60 seconds to cross, the speed of the sun.
 *
 * It is light, not a drawn object: no glass, no prism, no outline is ever
 * painted — only the light they would throw. It holds a still frame under
 * reduced motion and stops entirely off screen.
 */

type Band = {
  /** where the band sits across the sweep axis, 0 to 1 */
  offset: number;
  /** half-width of the band in sweep-axis pixels */
  width: number;
  /** how bright the cusp burns, 0 to 1 */
  cusp: number;
  /** seconds for one full crossing */
  period: number;
};

const BANDS: Band[] = [
  { offset: 0.1, width: 118, cusp: 0.62, period: 60 },
  { offset: 0.42, width: 210, cusp: 0.3, period: 86 },
  { offset: 0.78, width: 74, cusp: 0.78, period: 71 },
];

/** the angle the light falls at, low, like late sun through a window */
const ANGLE = (-19 * Math.PI) / 180;

/** Refract's --spec-* tokens, resolved here so the canvas speaks the theme */
const WARM = "255, 186, 132";
const COOL = "150, 152, 255";
const GREEN = "190, 236, 186";
const CUSP = "255, 253, 248";

export default function LightField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let onScreen = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** one band of light, drawn across the whole field at ANGLE */
    const band = (b: Band, t: number) => {
      // the sweep axis is perpendicular to the band, so a band travels across
      // the diagonal of the field
      const reach = Math.abs(width * Math.cos(ANGLE)) + Math.abs(height * Math.sin(ANGLE));
      const travel = reach + b.width * 4;
      const phase = ((t / b.period) + b.offset) % 1;
      const centre = phase * travel - b.width * 2;

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(ANGLE);

      const x = centre - reach / 2;
      const w = b.width;
      const grad = ctx.createLinearGradient(x - w, 0, x + w, 0);
      // the pane splits the edges: warm on the leading side, cool on the
      // trailing one, with a hard white cusp where the beam itself lands
      grad.addColorStop(0, `rgba(${WARM}, 0)`);
      grad.addColorStop(0.24, `rgba(${WARM}, ${0.13 * b.cusp})`);
      grad.addColorStop(0.44, `rgba(${GREEN}, ${0.08 * b.cusp})`);
      grad.addColorStop(0.478, `rgba(${CUSP}, ${0.2 * b.cusp})`);
      grad.addColorStop(0.5, `rgba(${CUSP}, ${0.95 * b.cusp})`);
      grad.addColorStop(0.522, `rgba(${CUSP}, ${0.2 * b.cusp})`);
      grad.addColorStop(0.56, `rgba(${COOL}, ${0.14 * b.cusp})`);
      grad.addColorStop(0.84, `rgba(${COOL}, ${0.06 * b.cusp})`);
      grad.addColorStop(1, `rgba(${COOL}, 0)`);

      ctx.fillStyle = grad;
      const span = Math.max(width, height) * 1.6;
      ctx.fillRect(x - w, -span / 2, w * 2, span);
      ctx.restore();
    };

    /**
     * The fan: one beam opened into its spectrum. It is the brief going in and
     * the work coming out, said in light rather than in a diagram.
     */
    const fan = (t: number) => {
      const vx = width * 0.84;
      const vy = -height * 0.16;
      const turn = Math.sin(t / 90) * 0.06;
      const reach = Math.hypot(width, height) * 1.25;
      const hues = [
        [WARM, 0.052],
        [GREEN, 0.042],
        [COOL, 0.05],
      ] as const;

      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(ANGLE + Math.PI / 2 + turn);

      hues.forEach(([rgb, alpha], i) => {
        const spread = 0.052 + i * 0.03;
        const skew = (i - 1) * 0.062;
        const grad = ctx.createLinearGradient(0, 0, 0, reach);
        grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${rgb}, ${alpha * 0.55})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.tan(skew - spread) * reach, reach);
        ctx.lineTo(Math.tan(skew + spread) * reach, reach);
        ctx.closePath();
        ctx.fill();
      });

      ctx.restore();
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      fan(t);
      for (const b of BANDS) band(b, t);
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // ~30fps is plenty for light that takes a minute to cross, and it halves
      // the work on a phone
      if (now - last < 33) return;
      last = now;
      draw(now / 1000);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        draw(14);
        return;
      }
      if (onScreen) frame = requestAnimationFrame(loop);
    };

    const onResize = () => {
      resize();
      start();
    };

    resize();
    start();

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else cancelAnimationFrame(frame);
      },
      { rootMargin: "120px" },
    );
    io.observe(canvas);

    window.addEventListener("resize", onResize, { passive: true });
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
