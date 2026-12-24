"use client";

import { useEffect, useRef } from "react";

/**
 * Six machines, one panel.
 *
 * Each service is a thing that runs, so the panel beside the list runs it:
 * the agent choosing a branch, the pipeline passing a job along, the article
 * writing itself, the clone answering, the site assembling, the week of posts
 * filling. The scene follows whichever service you are reading, and crossfades
 * when it changes.
 *
 * One canvas, one rAF, drawn in the same hairline-and-glow language as the
 * hero. It pauses off-screen and holds a still frame under reduced motion.
 */

const SCENES = [
  "agenti",
  "automazione",
  "blog",
  "chatbot",
  "siti",
  "social",
] as const;

export default function ServiceMachine({ index }: { index: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const want = useRef(index);
  const first = useRef(true);
  const lead = useRef(false);

  /* On a wide screen the panel follows whichever service is being read, in
     the pane that sticks beside it. On a narrow one there is no such pane:
     the panel would show the first scene and stop there. So it takes the
     lead and runs the six itself. */
  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 63.999rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    const sync = () => {
      window.clearInterval(timer);
      timer = 0;
      lead.current = narrow.matches && !still.matches;
      if (!lead.current) return;
      timer = window.setInterval(() => {
        const el = canvasRef.current;
        if (!el) return;
        el.classList.add("is-swapping");
        window.setTimeout(() => {
          want.current = (want.current + 1) % SCENES.length;
          el.classList.remove("is-swapping");
        }, 170);
      }, 4200);
    };
    sync();
    narrow.addEventListener("change", sync);
    still.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      narrow.removeEventListener("change", sync);
      still.removeEventListener("change", sync);
    };
  }, []);

  /* The screen blanks, changes channel and comes back. Drawing two scenes
     at once never reads as a crossfade — every primitive sets its own alpha,
     so the two just pile up — and the blank is what a panel switching source
     would do anyway. */
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    if (lead.current) return; // the panel is running its own cycle
    if (first.current) {
      first.current = false;
      want.current = index;
      return;
    }
    el.classList.add("is-swapping");
    const t = window.setTimeout(() => {
      want.current = index;
      el.classList.remove("is-swapping");
    }, 170);
    return () => window.clearTimeout(t);
  }, [index]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const read = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
    const LIME = read("--color-accent", "#b1ea57");
    const BLUE = read("--color-signal", "#449df0");
    const SPARK = read("--color-spark", "#e2feb8");
    const RULE = read("--color-rule", "#1f3535");
    const INK = read("--color-muted", "#889595");
    const BODY = read("--color-base-3", "#0b2222");

    /* the soft brush, as everywhere else on this page */
    function makeBrush(colour: string) {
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
    const GLOW = { lime: makeBrush(LIME), blue: makeBrush(BLUE), spark: makeBrush(SPARK) };

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let t0 = 0;

    /* ---------------------------------------------------------------- bits */
    const ease = (u: number) => u * u * (3 - 2 * u);
    const clamp01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u);

    function glow(brush: HTMLCanvasElement, x: number, y: number, r: number, a: number) {
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      ctx!.globalAlpha = a;
      ctx!.drawImage(brush, x - r, y - r, r * 2, r * 2);
      ctx!.restore();
    }

    function plate(x: number, y: number, bw: number, bh: number, lit: number, tint = LIME) {
      const r = Math.min(9, bh / 2);
      if (lit > 0.01) glow(tint === BLUE ? GLOW.blue : GLOW.lime, x + bw / 2, y + bh / 2, Math.max(bw, bh) * 0.9, lit * 0.3);
      ctx!.beginPath();
      ctx!.roundRect(x, y, bw, bh, r);
      ctx!.fillStyle = BODY;
      ctx!.fill();
      if (lit > 0.01) {
        ctx!.save();
        ctx!.globalCompositeOperation = "lighter";
        ctx!.globalAlpha = lit * 0.22;
        ctx!.fillStyle = tint;
        ctx!.fill();
        ctx!.restore();
      }
      ctx!.lineWidth = 1.2;
      ctx!.strokeStyle = lit > 0.35 ? SPARK : tint;
      ctx!.globalAlpha = 0.42 + lit * 0.58;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    }

    function line(x1: number, y1: number, x2: number, y2: number, a: number, tint = LIME) {
      ctx!.beginPath();
      ctx!.moveTo(x1, y1);
      ctx!.lineTo(x2, y2);
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = tint;
      ctx!.globalAlpha = a;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    }

    function bar(x: number, y: number, len: number, thick: number, a: number, tint = INK) {
      ctx!.beginPath();
      ctx!.roundRect(x, y, Math.max(0, len), thick, thick / 2);
      ctx!.fillStyle = tint;
      ctx!.globalAlpha = a;
      ctx!.fill();
      ctx!.globalAlpha = 1;
    }

    /* -------------------------------------------------------------- scenes */
    /** the agent reads, weighs three ways to answer, takes one */
    function agenti(t: number) {
      const cx = w / 2;
      const cy = h * 0.26;
      const span = 3.4;
      const u = (t % span) / span;
      const pick = Math.floor(t / span) % 3;
      const ends: Array<[number, number]> = [
        [w * 0.2, h * 0.74],
        [w * 0.5, h * 0.84],
        [w * 0.8, h * 0.74],
      ];
      ends.forEach(([ex, ey], i) => {
        const on = i === pick;
        line(cx, cy + 17, ex, ey - 13, on ? 0.5 : 0.12);
        plate(ex - 26, ey - 13, 52, 26, on && u > 0.6 ? ease(clamp01((u - 0.6) / 0.25)) : 0);
      });
      plate(cx - 34, cy - 17, 68, 34, 0.55 + Math.sin(t * 2.4) * 0.3);
      if (u > 0.3 && u < 0.72) {
        const k = ease(clamp01((u - 0.3) / 0.42));
        const [ex, ey] = ends[pick];
        glow(GLOW.spark, cx + (ex - cx) * k, cy + 17 + (ey - 13 - cy - 17) * k, 16, 0.5);
      }
    }

    /** a job entering on the left and leaving on the right, through three hands */
    function automazione(t: number) {
      const y = h * 0.5;
      const xs = [w * 0.2, w * 0.5, w * 0.8];
      const span = 3.6;
      const u = (t % span) / span;
      const head = clamp01((u - 0.08) / 0.78);
      line(w * 0.04, y, w * 0.96, y, 0.16);
      xs.forEach((x, i) => {
        const at = (i + 0.5) / 3;
        const near = 1 - Math.min(1, Math.abs(head - at) * 9);
        plate(x - 27, y - 20, 54, 40, Math.max(0, near));
        bar(x - 16, y + 30, 32, 2, 0.18);
      });
      if (u > 0.06 && u < 0.92) {
        const x = w * 0.08 + (w * 0.84) * head;
        glow(GLOW.spark, x, y, 18, 0.55);
      }
      bar(w * 0.04, y - 1, 10, 2, 0.4, LIME);
      bar(w * 0.92, y - 1, 10, 2, 0.4, LIME);
    }

    /** the article writing itself, picture and all */
    function blog(t: number) {
      const span = 7;
      const u = (t % span) / span;
      const x = w * 0.16;
      const pw = w * 0.68;
      ctx!.beginPath();
      ctx!.roundRect(x, h * 0.1, pw, h * 0.8, 8);
      ctx!.fillStyle = "rgba(0,0,0,0.45)";
      ctx!.fill();
      ctx!.strokeStyle = RULE;
      ctx!.globalAlpha = 0.9;
      ctx!.lineWidth = 1;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
      // the picture lands first
      const shot = ease(clamp01(u / 0.12));
      ctx!.globalAlpha = shot * 0.5;
      ctx!.fillStyle = BLUE;
      ctx!.beginPath();
      ctx!.roundRect(x + 14, h * 0.15, pw - 28, h * 0.2, 5);
      ctx!.fill();
      ctx!.globalAlpha = 1;
      // then the lines type themselves
      const rows = 8;
      const top = h * 0.41;
      const gap = (h * 0.44) / rows;
      for (let i = 0; i < rows; i++) {
        const start = 0.14 + (i / rows) * 0.74;
        const k = ease(clamp01((u - start) / 0.1));
        const full = (pw - 28) * (i % 3 === 2 ? 0.62 : 1);
        bar(x + 14, top + i * gap, full * k, 3, 0.5);
        if (k > 0 && k < 1) glow(GLOW.lime, x + 14 + full * k, top + i * gap + 1.5, 13, 0.4);
      }
    }

    /** the clone answering in your words */
    function chatbot(t: number) {
      const span = 5;
      const u = (t % span) / span;
      const askY = h * 0.3;
      const ansY = h * 0.56;
      const ask = ease(clamp01(u / 0.1));
      ctx!.globalAlpha = ask;
      plate(w * 0.1, askY - 18, w * 0.5, 36, 0, BLUE);
      bar(w * 0.14, askY - 5, w * 0.34 * ask, 3, 0.45);
      ctx!.globalAlpha = 1;
      const think = clamp01((u - 0.14) / 0.18);
      if (think > 0 && think < 1) {
        for (let i = 0; i < 3; i++) {
          const b = 0.4 + Math.sin(t * 6 - i * 0.9) * 0.4;
          glow(GLOW.lime, w * 0.58 + i * 12, ansY, 7, 0.25 + b * 0.3);
        }
      }
      const ans = ease(clamp01((u - 0.32) / 0.3));
      if (ans > 0) {
        ctx!.globalAlpha = ans;
        plate(w * 0.36, ansY - 24, w * 0.54, 48, 0.5);
        ctx!.globalAlpha = 1;
        bar(w * 0.4, ansY - 11, w * 0.46 * ans, 3, 0.6, LIME);
        bar(w * 0.4, ansY + 1, w * 0.3 * ans, 3, 0.35);
      }
      bar(w * 0.1, h * 0.78, w * 0.8, 1, 0.12);
    }

    /** the site putting itself together, with the agent already inside it */
    function siti(t: number) {
      const span = 5.2;
      const u = (t % span) / span;
      const x = w * 0.12;
      const pw = w * 0.76;
      const blocks: Array<[number, number, number, number]> = [
        [x, h * 0.14, pw, h * 0.07],
        [x, h * 0.25, pw * 0.62, h * 0.2],
        [x, h * 0.49, pw * 0.3, h * 0.16],
        [x + pw * 0.35, h * 0.49, pw * 0.3, h * 0.16],
        [x + pw * 0.7, h * 0.49, pw * 0.3, h * 0.16],
        [x, h * 0.7, pw, h * 0.1],
      ];
      blocks.forEach((b, i) => {
        const k = ease(clamp01((u - i * 0.1) / 0.14));
        if (k <= 0) return;
        const [bx, by, bw, bh] = b;
        const s = 0.92 + 0.08 * k;
        const cx = bx + bw / 2;
        const cy = by + bh / 2;
        ctx!.globalAlpha = k;
        plate(cx - (bw * s) / 2, cy - (bh * s) / 2, bw * s, bh * s, 0);
        ctx!.globalAlpha = 1;
      });
      // the agent, already living in the corner
      const on = u > 0.68;
      if (on) {
        const b = 0.5 + Math.sin(t * 5) * 0.5;
        glow(GLOW.lime, x + pw - 16, h * 0.75, 20, 0.25 + b * 0.3);
        plate(x + pw - 26, h * 0.75 - 10, 20, 20, 0.6 + b * 0.4);
      }
    }

    /** the week of posts filling itself in */
    function social(t: number) {
      const span = 6;
      const u = (t % span) / span;
      const cols = 3;
      const rows = 3;
      const pad = w * 0.14;
      const cell = (w - pad * 2) / cols;
      const top = h * 0.5 - (cell * rows) / 2;
      for (let i = 0; i < cols * rows; i++) {
        const cx = pad + (i % cols) * cell;
        const cy = top + Math.floor(i / cols) * cell;
        const start = (i / (cols * rows)) * 0.8;
        const k = ease(clamp01((u - start) / 0.12));
        ctx!.globalAlpha = 0.25 + k * 0.75;
        plate(cx + 4, cy + 4, cell - 8, cell - 8, k * 0.7, i % 4 === 3 ? BLUE : LIME);
        ctx!.globalAlpha = 1;
        if (k > 0.1) {
          bar(cx + 12, cy + cell - 20, (cell - 24) * k, 2, 0.4);
          if (k < 1) glow(GLOW.spark, cx + cell / 2, cy + cell / 2, cell * 0.5, 0.3);
        }
      }
    }

    const PAINT: Record<(typeof SCENES)[number], (t: number) => void> = {
      agenti,
      automazione,
      blog,
      chatbot,
      siti,
      social,
    };

    function grid() {
      const step = Math.max(22, w / 11);
      ctx!.strokeStyle = RULE;
      ctx!.lineWidth = 1;
      ctx!.globalAlpha = 0.5;
      for (let x = step; x < w; x += step) {
        ctx!.beginPath();
        ctx!.moveTo(Math.round(x) + 0.5, 0);
        ctx!.lineTo(Math.round(x) + 0.5, h);
        ctx!.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx!.beginPath();
        ctx!.moveTo(0, Math.round(y) + 0.5);
        ctx!.lineTo(w, Math.round(y) + 0.5);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    function draw(now: number) {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;

      ctx!.clearRect(0, 0, w, h);
      grid();
      PAINT[SCENES[want.current]](t);
    }

    function resize() {
      const rect = wrap!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(3000);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      draw(now);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
    io.observe(wrap);

    if (still) draw(3000);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="machine" aria-hidden="true">
      <canvas ref={canvasRef} className="machine__canvas" />
    </div>
  );
}
