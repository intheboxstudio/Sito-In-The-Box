"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * The signature: the studio's own chain, drawn as a working machine.
 *
 * Fonti → Agente editoriale → Clone & social → Segretaria AI. The four
 * stations are real components on a board, and the chain is ONE continuous
 * path: a charge is born in the first component, runs the wire, enters the
 * next component through its left edge, crosses its inside, leaves by the
 * right edge, and so on to the end. A component lights while a charge is
 * actually inside it, not when something arrives nearby.
 *
 * The path is sampled once per resize into an arc-length table, so a charge
 * holds one speed over wires and components alike instead of racing the
 * straight stretches.
 *
 * Canvas draws the board, the wires, the components and the light. The DOM
 * carries the names, in the real typeface, from the same coordinates, so they
 * stay crisp and a screen reader can read the chain in order. Nothing
 * animates a layout property; the canvas pauses off-screen and holds one
 * still frame under reduced motion.
 */

type Station = { id: string; label: string; note: string; href: string; x: number; y: number };

const STATIONS: Station[] = [
  { id: "fonti", label: "Fonti", note: "web, feed, documenti", href: "#servizi", x: 0.07, y: 0.56 },
  {
    id: "agente",
    label: "Agente editoriale",
    note: "legge, decide, scrive",
    href: "/servizi/blog-automatici",
    x: 0.35,
    y: 0.25,
  },
  {
    id: "social",
    label: "Clone & social",
    note: "pubblica e racconta",
    href: "/servizi/social-media-copywriting",
    x: 0.65,
    y: 0.67,
  },
  {
    id: "segretaria",
    label: "Segretaria AI",
    note: "risponde e prenota",
    href: "/servizi/chatbot-cloni-aziendali",
    x: 0.93,
    y: 0.33,
  },
];

type Sample = { x: number; y: number; s: number; w: number; station: number };

/** Narrow screens pull the chain in from the edges so nothing is clipped. */
function spreadFor(width: number) {
  if (width >= 1100) return 1;
  if (width <= 600) return 0.6;
  return 0.6 + ((width - 600) / 500) * 0.4;
}
/** On a narrow screen the chain also flattens, or the wires stand up
 *  almost vertical between stations that are nearly on top of each other. */
function squashFor(width: number) {
  if (width >= 900) return 1;
  if (width <= 420) return 0.52;
  return 0.52 + ((width - 420) / 480) * 0.48;
}
function squareFor(width: number) {
  if (width >= 1100) return 44;
  if (width <= 600) return 28;
  return 28 + ((width - 600) / 500) * 16;
}

const SPEED = 210; // px a second along a wire
/** Inside a component the charge crawls: the work is what takes the time, and
 *  it is also the only way the crossing is long enough to watch. */
const DRAG = 5.5;
const CHARGES = 5;

export default function FlowField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ spread: 1, squash: 1, square: 44 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) =>
      css.getPropertyValue(name).trim() || fallback;
    const LIME = read("--color-accent", "#b1ea57");
    const BLUE = read("--color-signal", "#449df0");
    const SPARK = read("--color-spark", "#e2feb8");
    const RULE = read("--color-rule", "#1f3535");
    const BASE2 = read("--color-base-2", "#061a1a");

    /** A soft round brush, built once per colour. The light is laid down with
     *  these, additively, so a charge reads as a diffuse glow with no edge
     *  instead of a row of little dots. The colour is flooded flat and then
     *  masked by a radial alpha ramp, which keeps this working whatever
     *  colour space the tokens are written in. */
    function brush(colour: string) {
      const size = 128;
      const s = document.createElement("canvas");
      s.width = size;
      s.height = size;
      const c = s.getContext("2d");
      if (!c) return s;
      c.fillStyle = colour;
      c.fillRect(0, 0, size, size);
      const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.16, "rgba(255,255,255,0.64)");
      g.addColorStop(0.38, "rgba(255,255,255,0.25)");
      g.addColorStop(0.66, "rgba(255,255,255,0.07)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = g;
      c.fillRect(0, 0, size, size);
      return s;
    }
    const BRUSH = { lime: brush(LIME), blue: brush(BLUE), spark: brush(SPARK) };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let wireLayer: HTMLCanvasElement | null = null;
    let square = 44;
    let samples: Sample[] = [];
    let total = 1;
    let centres: { x: number; y: number }[] = [];
    const glow = STATIONS.map(() => 0);
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let raf = 0;
    let visible = true;
    let last = 0;

    /** One arc-length table for the whole chain, components included. */
    function build() {
      const spread = spreadFor(width);
      square = squareFor(width);
      const half = square / 2;
      const squash = squashFor(width);
      centres = STATIONS.map((st) => ({
        x: (0.5 + (st.x - 0.5) * spread) * width,
        y: (0.5 + (st.y - 0.5) * squash) * height,
      }));

      const pts: Sample[] = [];
      let s = 0;
      let w = 0;
      let prev: { x: number; y: number } | null = null;
      const push = (x: number, y: number, station: number) => {
        if (prev) {
          const d = Math.hypot(x - prev.x, y - prev.y);
          s += d;
          w += d * (station >= 0 ? DRAG : 1);
        }
        pts.push({ x, y, s, w, station });
        prev = { x, y };
      };

      STATIONS.forEach((_, i) => {
        const c = centres[i];
        // straight across the component, left edge to right edge
        const steps = 12;
        for (let k = 0; k <= steps; k++) {
          push(c.x - half + (square * k) / steps, c.y, i);
        }
        // the wire out to the next component
        const next = centres[i + 1];
        if (!next) return;
        const ax = c.x + half;
        const ay = c.y;
        const bx = next.x - half;
        const by = next.y;
        const pull = (bx - ax) * 0.52;
        const wsteps = 120;
        for (let k = 1; k <= wsteps; k++) {
          const t = k / wsteps;
          const u = 1 - t;
          const x =
            u * u * u * ax +
            3 * u * u * t * (ax + pull) +
            3 * u * t * t * (bx - pull) +
            t * t * t * bx;
          const y = u * u * u * ay + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * by;
          push(x, y, -1);
        }
      });

      samples = pts;
      total = Math.max(w, 1);
      bakeWires();
    }

    /** The wire is a soft band, not a hairline: it is blurred once into its
     *  own layer at resize and then stamped each frame, so the blur costs
     *  nothing per frame and the path keeps no hard edge anywhere. */
    function bakeWires() {
      const layer = document.createElement("canvas");
      layer.width = Math.max(1, Math.round(width * dpr));
      layer.height = Math.max(1, Math.round(height * dpr));
      const g = layer.getContext("2d");
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.strokeStyle = LIME;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      let drawing = false;
      for (const p of samples) {
        if (p.station >= 0) {
          drawing = false;
          continue;
        }
        if (!drawing) {
          g.moveTo(p.x, p.y);
          drawing = true;
        } else g.lineTo(p.x, p.y);
      }
      g.filter = "blur(8px)";
      g.globalAlpha = 0.6;
      g.lineWidth = 6;
      g.stroke();
      g.filter = "blur(2.5px)";
      g.globalAlpha = 0.5;
      g.lineWidth = 1.6;
      g.stroke();
      g.filter = "none";
      wireLayer = layer;
    }

    function at(s: number): Sample {
      const target = ((s % total) + total) % total;
      let lo = 0;
      let hi = samples.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (samples[mid].w < target) lo = mid + 1;
        else hi = mid;
      }
      return samples[lo];
    }

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      setLayout({ spread: spreadFor(width), squash: squashFor(width), square: squareFor(width) });
    }

    function board() {
      const step = Math.max(34, Math.min(58, width / 26));
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = RULE;
      for (let i = 0, x = -step; x < width + step * 2; x += step, i++) {
        ctx!.globalAlpha = i % 5 === 0 ? 0.62 : 0.26;
        ctx!.beginPath();
        ctx!.moveTo(Math.round(x) + 0.5, -step);
        ctx!.lineTo(Math.round(x) + 0.5, height + step);
        ctx!.stroke();
      }
      for (let i = 0, y = -step; y < height + step * 2; y += step, i++) {
        ctx!.globalAlpha = i % 5 === 0 ? 0.62 : 0.26;
        ctx!.beginPath();
        ctx!.moveTo(-step, Math.round(y) + 0.5);
        ctx!.lineTo(width + step, Math.round(y) + 0.5);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    /** The baked band, laid down as light rather than ink. */
    function wires() {
      if (!wireLayer) return;
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      ctx!.globalAlpha = 0.42;
      ctx!.drawImage(wireLayer, 0, 0, width, height);
      ctx!.restore();
    }

    function components() {
      const half = square / 2;
      const r = Math.max(3, square * 0.16);
      centres.forEach((c, i) => {
        const g = glow[i];
        const x = c.x - half;
        const y = c.y - half;

        // the halo it throws while something is inside it
        if (g > 0.01) {
          ctx!.save();
          ctx!.globalAlpha = g * 0.45;
          ctx!.shadowColor = LIME;
          ctx!.shadowBlur = 24 + g * 30;
          ctx!.fillStyle = LIME;
          ctx!.beginPath();
          ctx!.roundRect(x, y, square, square, r);
          ctx!.fill();
          ctx!.restore();
        }

        // the body, so the wire disappears behind it and the light reads inside
        ctx!.globalAlpha = 1;
        ctx!.fillStyle = BASE2;
        ctx!.beginPath();
        ctx!.roundRect(x, y, square, square, r);
        ctx!.fill();

        // the inside, lit by whatever is crossing it
        if (g > 0.01) {
          ctx!.save();
          ctx!.beginPath();
          ctx!.roundRect(x + 1, y + 1, square - 2, square - 2, Math.max(2, r - 1));
          ctx!.clip();
          const wash = ctx!.createLinearGradient(x, y, x, y + square);
          wash.addColorStop(0, LIME);
          wash.addColorStop(1, BLUE);
          ctx!.globalAlpha = g * 0.3;
          ctx!.fillStyle = wash;
          ctx!.fillRect(x, y, square, square);
          ctx!.restore();
        }

        // the edge
        ctx!.lineWidth = 1.5;
        ctx!.strokeStyle = g > 0.02 ? SPARK : LIME;
        ctx!.globalAlpha = 0.4 + g * 0.6;
        ctx!.beginPath();
        ctx!.roundRect(x + 0.75, y + 0.75, square - 1.5, square - 1.5, r);
        ctx!.stroke();

        // the two pins the wire lands on
        ctx!.globalAlpha = 0.45 + g * 0.55;
        ctx!.fillStyle = g > 0.02 ? SPARK : LIME;
        ctx!.fillRect(c.x - half - 4, c.y - 0.75, 4, 1.5);
        ctx!.fillRect(c.x + half, c.y - 0.75, 4, 1.5);
        ctx!.globalAlpha = 1;
      });
    }

    /** The charges: a diffuse head trailing a very light wake. Every mark is
     *  the soft brush, drawn additively, so the overlapping stamps blend into
     *  one continuous glow instead of reading as beads on a string. */
    function charges(now: number) {
      const head0 = (now / 1000) * SPEED;
      const gap = total / CHARGES;
      const steps = 26;
      const tail = Math.max(120, square * 3.6);
      const k = width > 700 ? 1 : 0.76;

      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";

      for (let i = 0; i < CHARGES; i++) {
        const soft = i % 2 === 0 ? BRUSH.lime : BRUSH.blue;
        const headS = head0 + i * gap;
        const head = at(headS);
        if (head.station >= 0) glow[head.station] = 1;

        for (let t = steps; t >= 0; t--) {
          const p = at(headS - (t / steps) * tail);
          const fade = 1 - t / steps;
          const inside = p.station >= 0;
          // wide and faint at the back, wider and warmer at the head
          const r = (16 + fade * (inside ? 30 : 22)) * k;
          ctx!.globalAlpha = fade * fade * (inside ? 0.15 : 0.1);
          ctx!.drawImage(soft, p.x - r, p.y - r, r * 2, r * 2);
        }

        // the head is three soft layers rather than a point: a wide halo, a
        // body and a warm centre. Nothing in it has an edge to resolve, so
        // it reads as a lit smudge travelling the wire.
        const b = (head.station >= 0 ? 1.2 : 1) * k;
        const stamp = (img: CanvasImageSource, rad: number, alpha: number) => {
          ctx!.globalAlpha = alpha;
          ctx!.drawImage(img, head.x - rad * b, head.y - rad * b, rad * 2 * b, rad * 2 * b);
        };
        stamp(soft, 44, 0.09);
        stamp(soft, 21, 0.15);
        stamp(BRUSH.spark, 9, 0.28);
      }

      ctx!.restore();
      ctx!.globalAlpha = 1;
    }

    function draw(now: number) {
      ctx!.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      for (let i = 0; i < glow.length; i++) glow[i] *= 0.9;

      ctx!.save();
      ctx!.translate((pointer.x - 0.5) * 24, (pointer.y - 0.5) * 16);
      board();
      wires();
      components();
      // the light last, and only once: it is additive, so a second pass
      // would simply double it. Over the bodies, a charge crossing a
      // component lights it from the inside instead of hiding behind it.
      charges(now);
      ctx!.restore();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (now - last < 1000 / 45) return;
      last = now;
      draw(now);
    }

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(4200);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(wrap);

    function onPointer(e: PointerEvent) {
      const rect = wrap!.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / rect.width;
      pointer.ty = (e.clientY - rect.top) / rect.height;
    }
    function onLeave() {
      pointer.tx = 0.5;
      pointer.ty = 0.5;
    }

    if (still) {
      draw(4200);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`flow ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="flow__canvas" />

      <ol className="flow__stations" aria-label="La catena dello studio, dalla fonte alla risposta">
        {STATIONS.map((station, i) => (
          <li
            key={station.id}
            className="flow__station"
            data-side={i % 2 === 1 ? "up" : "down"}
            style={{
              left: `${(0.5 + (station.x - 0.5) * layout.spread) * 100}%`,
              top: `${(0.5 + (station.y - 0.5) * layout.squash) * 100}%`,
              ["--sq" as string]: `${layout.square}px`,
            }}
          >
            <Link href={station.href} className="flow__link">
              <span className="flow__label">{station.label}</span>
              <span className="flow__note">{station.note}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
