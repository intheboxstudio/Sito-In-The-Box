"use client";

import { useEffect, useRef } from "react";

/**
 * Six machines, one panel.
 *
 * Each service is a thing that runs, so the panel beside the list runs it.
 * Not a logo for the service: the work itself, played out. The agent taking
 * a job and opening your own systems to do it. A job crossing the company
 * from the form that starts it to the tick that ends it. An article built
 * out of the sources it read, then published on the three days of the week
 * it goes out. The clone answering a customer with a page of your own
 * documents lit behind it. A site assembling itself and reflowing onto a
 * phone. A week of posts written one caption at a time and filling the grid.
 *
 * Everything is drawn in a 100 x 68 space of its own and letterboxed into
 * the panel by a single transform, so no composition can ever be cut by the
 * frame, whatever shape the panel takes on. One canvas, one rAF. It pauses
 * off-screen and holds a still frame under reduced motion.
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
  /* Every scene is a loop that tells something from its own beginning, so
     the clock restarts whenever the panel changes channel: you never arrive
     in the middle of a sentence. */
  const clock = useRef(0);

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
          clock.current = performance.now();
          el.classList.remove("is-swapping");
        }, 170);
      }, 8800);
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
      clock.current = performance.now();
      el.classList.remove("is-swapping");
    }, 170);
    return () => window.clearTimeout(t);
  }, [index]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const c = canvas.getContext("2d");
    if (!c) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const read = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
    const LIME = read("--color-accent", "#b1ea57");
    const BLUE = read("--color-signal", "#449df0");
    const SPARK = read("--color-spark", "#e2feb8");
    const RULE = read("--color-rule", "#1f3535");
    const INK = read("--color-muted", "#889595");
    const BODY = read("--color-base-3", "#0b2222");
    const DEEP = read("--color-base-2", "#071a1a");

    /* the soft brush, as everywhere else on this page */
    function makeBrush(colour: string) {
      const s = document.createElement("canvas");
      s.width = 96;
      s.height = 96;
      const b = s.getContext("2d");
      if (!b) return s;
      b.fillStyle = colour;
      b.fillRect(0, 0, 96, 96);
      const g = b.createRadialGradient(48, 48, 0, 48, 48, 48);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.2, "rgba(255,255,255,0.6)");
      g.addColorStop(0.46, "rgba(255,255,255,0.24)");
      g.addColorStop(0.74, "rgba(255,255,255,0.06)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      b.globalCompositeOperation = "destination-in";
      b.fillStyle = g;
      b.fillRect(0, 0, 96, 96);
      return s;
    }
    const GLOW = {
      lime: makeBrush(LIME),
      blue: makeBrush(BLUE),
      spark: makeBrush(SPARK),
    };

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    /* ------------------------------------------------------------- space
       A scene is composed once, in 100 x 68 units, and fitted to whatever
       the panel turns out to be. K is panel pixels per unit, which is how
       a hairline stays a hairline at any size. */
    const VW = 100;
    const VH = 68;
    let K = 1;

    function enter() {
      K = Math.min(w / VW, h / VH) * 0.95;
      c!.save();
      c!.translate((w - VW * K) / 2, (h - VH * K) / 2);
      c!.scale(K, K);
    }
    const leave = () => c!.restore();

    /* ------------------------------------------------------------- atoms */
    const ease = (u: number) => u * u * (3 - 2 * u);
    const clamp01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u);
    /** 0 before a, 1 after b, eased between: the only timing primitive here */
    const at = (u: number, a: number, b: number) =>
      ease(clamp01((u - a) / Math.max(1e-5, b - a)));
    /** 0 at the edges of [a, b], 1 in the middle: a beat that comes and goes */
    const beat = (u: number, a: number, b: number) => {
      const k = clamp01((u - a) / Math.max(1e-5, b - a));
      return ease(k < 0.5 ? k * 2 : (1 - k) * 2);
    };

    function rr(x: number, y: number, bw: number, bh: number, r: number) {
      const W = Math.max(0, bw);
      const H = Math.max(0, bh);
      c!.beginPath();
      c!.roundRect(x, y, W, H, Math.min(r, Math.min(W, H) / 2));
    }
    function paint(tint: string, a = 1) {
      c!.fillStyle = tint;
      c!.globalAlpha = a;
      c!.fill();
      c!.globalAlpha = 1;
    }
    function edge(tint: string, a = 1, px = 1) {
      c!.strokeStyle = tint;
      c!.globalAlpha = a;
      c!.lineWidth = px / K;
      c!.stroke();
      c!.globalAlpha = 1;
    }
    function glow(b: HTMLCanvasElement, x: number, y: number, r: number, a: number) {
      if (a <= 0.004) return;
      c!.save();
      c!.globalCompositeOperation = "lighter";
      c!.globalAlpha = a;
      c!.drawImage(b, x - r, y - r, r * 2, r * 2);
      c!.restore();
    }
    const brushOf = (tint: string) =>
      tint === BLUE ? GLOW.blue : tint === SPARK ? GLOW.spark : GLOW.lime;

    /** a surface: the one solid thing everything else is built from */
    function card(
      x: number,
      y: number,
      bw: number,
      bh: number,
      r = 2.4,
      lit = 0,
      tint = LIME,
      a = 1,
    ) {
      if (a <= 0.01 || bw <= 0 || bh <= 0) return;
      if (lit > 0.01)
        glow(brushOf(tint), x + bw / 2, y + bh / 2, Math.max(bw, bh) * 0.8, lit * 0.2 * a);
      rr(x, y, bw, bh, r);
      paint(BODY, 0.94 * a);
      if (lit > 0.01) {
        c!.save();
        c!.globalCompositeOperation = "lighter";
        rr(x, y, bw, bh, r);
        paint(tint, lit * 0.15 * a);
        c!.restore();
      }
      rr(x, y, bw, bh, r);
      edge(lit > 0.4 ? SPARK : tint, (0.32 + lit * 0.58) * a, 1.1);
    }
    /** a line of writing */
    function bar(x: number, y: number, len: number, thick: number, a: number, tint = INK) {
      if (len <= 0.05 || a <= 0.01) return;
      rr(x, y, len, thick, thick / 2);
      paint(tint, a);
    }
    function dot(x: number, y: number, r: number, a: number, tint = LIME) {
      if (a <= 0.01) return;
      c!.beginPath();
      c!.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      paint(tint, a);
    }
    function seg(x1: number, y1: number, x2: number, y2: number, a: number, tint = RULE, px = 1) {
      c!.beginPath();
      c!.moveTo(x1, y1);
      c!.lineTo(x2, y2);
      edge(tint, a, px);
    }
    function bend(
      x1: number, y1: number, bx: number, by: number, x2: number, y2: number,
      a: number, tint = RULE, px = 1,
    ) {
      c!.beginPath();
      c!.moveTo(x1, y1);
      c!.quadraticCurveTo(bx, by, x2, y2);
      edge(tint, a, px);
    }
    /** the point k of the way along that same curve */
    function onBend(
      x1: number, y1: number, bx: number, by: number, x2: number, y2: number, k: number,
    ): [number, number] {
      const m = 1 - k;
      return [
        m * m * x1 + 2 * m * k * bx + k * k * x2,
        m * m * y1 + 2 * m * k * by + k * k * y2,
      ];
    }
    /** current, running a wire */
    function spark(x: number, y: number, a = 1, r = 2.6) {
      glow(GLOW.spark, x, y, r * 2.6, 0.5 * a);
      dot(x, y, r * 0.42, 0.95 * a, SPARK);
    }
    /** a check drawn in, never stamped */
    function tick(x: number, y: number, r: number, k: number, tint = LIME) {
      if (k <= 0.01) return;
      const p0: [number, number] = [x - r * 0.62, y + r * 0.04];
      const p1: [number, number] = [x - r * 0.16, y + r * 0.46];
      const p2: [number, number] = [x + r * 0.62, y - r * 0.46];
      const l1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const l2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const d = (l1 + l2) * ease(k);
      c!.beginPath();
      c!.moveTo(p0[0], p0[1]);
      if (d <= l1) {
        const m = d / l1;
        c!.lineTo(p0[0] + (p1[0] - p0[0]) * m, p0[1] + (p1[1] - p0[1]) * m);
      } else {
        c!.lineTo(p1[0], p1[1]);
        const m = (d - l1) / l2;
        c!.lineTo(p1[0] + (p2[0] - p1[0]) * m, p1[1] + (p2[1] - p1[1]) * m);
      }
      c!.lineCap = "round";
      c!.lineJoin = "round";
      edge(tint, 1, 1.7);
      c!.lineCap = "butt";
    }
    /** the pointer: nothing says "someone is using this" faster */
    function pointer(x: number, y: number, a: number) {
      if (a <= 0.01) return;
      const s = 0.58;
      c!.save();
      c!.translate(x, y);
      c!.beginPath();
      c!.moveTo(0, 0);
      c!.lineTo(0, 11 * s);
      c!.lineTo(3 * s, 8.4 * s);
      c!.lineTo(4.9 * s, 12.6 * s);
      c!.lineTo(6.6 * s, 11.8 * s);
      c!.lineTo(4.7 * s, 7.8 * s);
      c!.lineTo(8.4 * s, 7.4 * s);
      c!.closePath();
      paint(SPARK, a);
      edge(BODY, a * 0.9, 1);
      c!.restore();
    }
    /** a browser, chrome and all */
    function win(x: number, y: number, bw: number, bh: number, a = 1) {
      const head = 5.4;
      rr(x, y, bw, bh, 3);
      paint(DEEP, 0.96 * a);
      c!.save();
      rr(x, y, bw, bh, 3);
      c!.clip();
      c!.beginPath();
      c!.rect(x, y, bw, head);
      paint(BODY, a);
      seg(x, y + head, x + bw, y + head, 0.9 * a, RULE, 1);
      c!.restore();
      rr(x, y, bw, bh, 3);
      edge(RULE, a, 1.2);
      for (let i = 0; i < 3; i += 1)
        dot(x + 3 + i * 2.6, y + head / 2, 0.72, (i === 0 ? 0.6 : 0.34) * a, i === 0 ? LIME : INK);
      bar(x + 11, y + head / 2 - 1.3, Math.max(6, bw * 0.46), 2.6, 0.5 * a, RULE);
      return head;
    }
    /** a phone, notch and all */
    function phone(x: number, y: number, bw: number, bh: number, a = 1) {
      rr(x, y, bw, bh, 4);
      paint(DEEP, 0.96 * a);
      rr(x, y, bw, bh, 4);
      edge(RULE, a, 1.3);
      rr(x + bw / 2 - 3, y + 1.6, 6, 1.3, 0.65);
      paint(RULE, a);
    }
    /** a page of yours: title, two lines, a corner folded by the light */
    function sheet(x: number, y: number, bw: number, bh: number, lit: number, a = 1) {
      card(x, y, bw, bh, 2, lit, LIME, a);
      bar(x + 3, y + 3.4, bw * 0.46, 2.2, (0.5 + lit * 0.5) * a, lit > 0.3 ? SPARK : LIME);
      bar(x + 3, y + 7.6, bw * 0.78, 1.6, 0.34 * a);
      bar(x + 3, y + 10.6, bw * 0.6, 1.6, 0.26 * a);
    }

    /* ------------------------------------------------------------ scenes */

    /** 1 — an agent takes a job, opens your systems, hands back the work */
    function agenti(t: number) {
      const span = 7.4;
      const u = (t % span) / span;
      const cx = 50;
      const cy = 34;

      /* the three systems it is allowed to open */
      const tools: Array<[number, number]> = [[13, 2], [41, 2], [69, 2]];
      const visit = tools.map((_, i) => {
        const a = 0.2 + i * 0.16;
        return { go: at(u, a, a + 0.07), back: at(u, a + 0.07, a + 0.14), lit: beat(u, a, a + 0.16) };
      });

      /* wires first, so everything else sits on top of them */
      tools.forEach(([tx], i) => {
        const x = tx + 9;
        bend(cx, cy - 10, x, 26, x, 16, 0.85, RULE, 1.3);
        const v = visit[i];
        if (v.lit > 0.02) bend(cx, cy - 10, x, 26, x, 16, v.lit * 0.85, LIME, 1.2);
      });
      seg(20, cy, 38, cy, 0.85, RULE, 1.3);
      bend(cx, cy + 10, cx + 16, 58, 72, 58, 0.85, RULE, 1.3);

      /* the job arriving */
      const inA = at(u, 0, 0.08) * (1 - at(u, 0.94, 1));
      const inX = -14 + at(u, 0, 0.1) * 17;
      sheet(inX, 27, 17, 14, beat(u, 0, 0.2) * 0.8, inA);

      /* the systems: a store, a calendar, a mailbox */
      tools.forEach(([tx, ty], i) => {
        const lit = visit[i].lit;
        card(tx, ty, 18, 14, 2.4, lit, i === 1 ? BLUE : LIME);
        const mx = tx + 9;
        const my = ty + 7;
        if (i === 0) {
          for (let k = 0; k < 3; k += 1) {
            c!.beginPath();
            c!.ellipse(mx, my - 3 + k * 3, 5, 1.7, 0, 0, Math.PI * 2);
            edge(lit > 0.4 ? SPARK : INK, 0.36 + lit * 0.6, 1);
          }
        } else if (i === 1) {
          rr(mx - 5.4, my - 4.4, 10.8, 9, 1.2);
          edge(lit > 0.4 ? SPARK : INK, 0.36 + lit * 0.6, 1);
          seg(mx - 5.4, my - 1.6, mx + 5.4, my - 1.6, 0.36 + lit * 0.6, lit > 0.4 ? SPARK : INK, 1);
          for (let k = 0; k < 3; k += 1)
            dot(mx - 3 + k * 3, my + 1.6, 0.8, 0.3 + lit * 0.7, lit > 0.4 ? SPARK : INK);
        } else {
          rr(mx - 5.4, my - 3.8, 10.8, 7.6, 1.2);
          edge(lit > 0.4 ? SPARK : INK, 0.36 + lit * 0.6, 1);
          c!.beginPath();
          c!.moveTo(mx - 5.4, my - 3.8);
          c!.lineTo(mx, my + 0.6);
          c!.lineTo(mx + 5.4, my - 3.8);
          edge(lit > 0.4 ? SPARK : INK, 0.36 + lit * 0.6, 1);
        }
      });

      /* the agent itself: a core that turns while it is working */
      const busy = at(u, 0.1, 0.18) * (1 - at(u, 0.72, 0.8));
      const turn = t * (0.8 + busy * 3.4);
      glow(GLOW.lime, cx, cy, 20, 0.1 + busy * 0.16);
      card(cx - 12, cy - 10, 24, 20, 3, 0.3 + busy * 0.5);
      c!.beginPath();
      c!.arc(cx, cy, 6.4, turn, turn + 1.9);
      edge(SPARK, 0.5 + busy * 0.5, 1.4);
      c!.beginPath();
      c!.arc(cx, cy, 6.4, turn + Math.PI, turn + Math.PI + 1.1);
      edge(LIME, 0.4 + busy * 0.4, 1.4);
      dot(cx, cy, 1.6 + Math.sin(t * 4) * 0.3, 0.6 + busy * 0.4, SPARK);

      /* the work going out, and the job done */
      const outK = at(u, 0.76, 0.86) * (1 - at(u, 0.95, 1));
      sheet(72, 50, 24, 16, at(u, 0.78, 0.9) * 0.9, outK);
      tick(90, 58, 4.4, at(u, 0.86, 0.95) * outK, SPARK);

      /* current, on whichever wire is live */
      if (u > 0.1 && u < 0.18) spark(...onBend(20, cy, 29, cy, 38, cy, at(u, 0.1, 0.18)));
      tools.forEach(([tx], i) => {
        const x = tx + 9;
        const v = visit[i];
        if (v.go > 0.01 && v.go < 0.99)
          spark(...onBend(cx, cy - 10, x, 26, x, 16, v.go));
        if (v.back > 0.01 && v.back < 0.99)
          spark(...onBend(x, 16, x, 26, cx, cy - 10, v.back));
      });
      if (u > 0.7 && u < 0.78)
        spark(...onBend(cx, cy + 10, cx + 16, 58, 72, 58, at(u, 0.7, 0.78)));
    }

    /** 2 — a job crosses the company on its own: in, sorted, filed, done */
    function automazione(t: number) {
      const span = 7.8;
      const rail = 34;
      const UP = 14;
      const DN = 54;

      /* the line the work runs on */
      const RAIL = 0.85;
      seg(2, rail, 40, rail, RAIL, RULE, 1.4);
      bend(40, rail, 54, rail, 68, UP, RAIL, RULE, 1.4);
      bend(40, rail, 54, rail, 68, DN, RAIL, RULE, 1.4);
      bend(68, UP, 80, UP, 88, rail, RAIL, RULE, 1.4);
      bend(68, DN, 80, DN, 88, rail, RAIL, RULE, 1.4);
      seg(88, rail, 98, rail, RAIL, RULE, 1.4);

      /* where each job is, and which way it went */
      type Job = { p: number; lane: number; n: number };
      const jobs: Job[] = [];
      for (let i = 0; i < 3; i += 1) {
        const tt = t + (i * span) / 3;
        const n = Math.floor(tt / span);
        jobs.push({ p: (tt % span) / span, lane: n % 2 === 0 ? UP : DN, n });
      }
      const place = (j: Job): [number, number] => {
        const p = j.p;
        if (p < 0.14) return [2 + (p / 0.14) * 16, rail];
        if (p < 0.34) return [18 + ((p - 0.14) / 0.2) * 22, rail];
        if (p < 0.58) return onBend(40, rail, 54, rail, 68, j.lane, (p - 0.34) / 0.24);
        if (p < 0.82) return onBend(68, j.lane, 80, j.lane, 88, rail, (p - 0.58) / 0.24);
        return [88 + ((p - 0.82) / 0.18) * 10, rail];
      };
      const near = (j: Job, a: number, b: number) =>
        j.p > a && j.p < b ? beat(j.p, a, b) : 0;
      const lit = (a: number, b: number) =>
        jobs.reduce((m, j) => Math.max(m, near(j, a, b)), 0);

      /* the form that starts it */
      const l1 = lit(0.08, 0.22);
      card(10, 26, 16, 16, 2.4, l1);
      bar(13, 30, 10, 1.8, 0.3 + l1 * 0.6);
      bar(13, 33.6, 7, 1.8, 0.24 + l1 * 0.5);
      bar(13, 37.2, 9, 1.8, 0.24 + l1 * 0.5);

      /* the rule that sorts it */
      const l2 = lit(0.28, 0.42);
      glow(GLOW.lime, 40, rail, 13, l2 * 0.2);
      c!.save();
      c!.translate(40, rail);
      c!.rotate(Math.PI / 4);
      rr(-6.4, -6.4, 12.8, 12.8, 1.6);
      paint(BODY, 0.94);
      rr(-6.4, -6.4, 12.8, 12.8, 1.6);
      edge(l2 > 0.4 ? SPARK : LIME, 0.34 + l2 * 0.6, 1.2);
      c!.restore();
      seg(36.6, rail, 43.4, rail, 0.3 + l2 * 0.6, l2 > 0.4 ? SPARK : INK, 1);

      /* the sheet it ends up in, filling a row at a time */
      const l3 = lit(0.5, 0.68);
      card(58, 6, 20, 16, 2.4, jobs.some((j) => j.lane === UP) ? l3 : 0, LIME);
      seg(58, 11, 78, 11, 0.4, RULE, 1);
      seg(65, 6, 65, 22, 0.3, RULE, 1);
      const rows = jobs.filter((j) => j.lane === UP).length;
      for (let i = 0; i < 3; i += 1) {
        const on = i < 1 + (rows % 3);
        bar(59.6, 13 + i * 3.2, 4, 1.6, on ? 0.5 : 0.16, on ? LIME : INK);
        bar(66.4, 13 + i * 3.2, 10, 1.6, on ? 0.4 : 0.14);
      }

      /* or the folder it is filed in */
      const l4 = lit(0.5, 0.68);
      const fl = jobs.some((j) => j.lane === DN) ? l4 : 0;
      card(58, 46, 20, 16, 2.4, fl, BLUE);
      c!.beginPath();
      c!.moveTo(60, 52);
      c!.lineTo(65, 52);
      c!.lineTo(66.6, 49.6);
      c!.lineTo(76, 49.6);
      edge(fl > 0.4 ? SPARK : BLUE, 0.34 + fl * 0.5, 1.1);
      bar(60, 55.4, 16, 1.6, 0.26 + fl * 0.4);
      bar(60, 58.2, 11, 1.6, 0.22 + fl * 0.35);

      /* and the tick at the end of it */
      const l5 = lit(0.78, 0.92);
      glow(GLOW.lime, 88, rail, 12, 0.08 + l5 * 0.3);
      c!.beginPath();
      c!.arc(88, rail, 7, 0, Math.PI * 2);
      paint(BODY, 0.94);
      c!.beginPath();
      c!.arc(88, rail, 7, 0, Math.PI * 2);
      edge(l5 > 0.3 ? SPARK : LIME, 0.36 + l5 * 0.6, 1.2);
      tick(88, rail, 4.6, Math.max(0.12, l5), l5 > 0.3 ? SPARK : LIME);

      /* the jobs themselves */
      jobs.forEach((j) => {
        const [x, y] = place(j);
        const a = (1 - at(j.p, 0.9, 1)) * at(j.p, 0, 0.04);
        glow(GLOW.spark, x, y, 7, 0.34 * a);
        rr(x - 2.4, y - 2.4, 4.8, 4.8, 1.2);
        paint(SPARK, 0.9 * a);
      });
    }

    /** 3 — the article built out of what it read, then published */
    function blog(t: number) {
      const span = 8.4;
      const u = (t % span) / span;
      const day = Math.floor(t / span) % 3;

      /* what it read this morning */
      const scan = at(u, 0.02, 0.26);
      for (let i = 0; i < 4; i += 1) {
        const y = 4 + i * 15;
        const k = clamp01((scan * 68 - y) / 12);
        card(2, y, 22, 12, 2, k * (1 - k) * 2.4, LIME);
        bar(4.4, y + 3, 12, 1.8, 0.3 + k * 0.4);
        bar(4.4, y + 6.4, 16, 1.6, 0.22 + k * 0.3);
        bar(4.4, y + 9, 9, 1.6, 0.2 + k * 0.26);
      }
      if (scan > 0.01 && scan < 0.99) {
        const y = scan * 68;
        seg(1, y, 25, y, 0.7, SPARK, 1.2);
        glow(GLOW.spark, 13, y, 9, 0.3);
      }
      seg(25, 34, 30, 34, 0.4, RULE, 1);
      if (u > 0.2 && u < 0.3) spark(25 + ((u - 0.2) / 0.1) * 5, 34);

      /* the piece, writing itself */
      card(29, 3, 37, 62, 2.6, 0.12, LIME);
      const shot = at(u, 0.26, 0.34);
      if (shot > 0.01) {
        rr(32, 6.5, 31, 13, 1.8);
        paint(BLUE, 0.42 * shot);
        rr(32, 6.5, 31, 13, 1.8);
        edge(BLUE, 0.6 * shot, 1);
        c!.beginPath();
        c!.arc(38, 15, 2.2, 0, Math.PI * 2);
        paint(SPARK, 0.5 * shot);
        c!.beginPath();
        c!.moveTo(32, 19.5);
        c!.lineTo(42, 12);
        c!.lineTo(50, 19.5);
        edge(SPARK, 0.45 * shot, 1);
      }
      const head = at(u, 0.34, 0.42);
      bar(32, 22.5, 28 * head, 3.2, 0.95 * head, SPARK);
      for (let i = 0; i < 7; i += 1) {
        const k = at(u, 0.44 + i * 0.045, 0.49 + i * 0.045);
        const full = 31 * (i % 3 === 2 ? 0.64 : 1);
        bar(32, 30 + i * 4.6, full * k, 1.8, 0.42);
        if (k > 0.02 && k < 0.98) {
          glow(GLOW.lime, 32 + full * k, 30.9 + i * 4.6, 5, 0.34);
          bar(32 + full * k, 29.4 + i * 4.6, 0.9, 3, 0.8, SPARK);
        }
      }

      /* and going out */
      const fly = at(u, 0.78, 0.88);
      const head2 = win(70, 5, 28, 25, 1);
      c!.save();
      rr(70, 5 + head2, 28, 25 - head2, 0);
      c!.clip();
      const shown = at(u, 0.86, 0.92);
      rr(72, 13, 24, 7, 1.2);
      paint(BLUE, 0.34 * shown);
      bar(72, 22, 24, 1.6, 0.4 * shown);
      bar(72, 25, 17, 1.6, 0.3 * shown);
      c!.restore();
      if (fly > 0.01 && fly < 0.99) {
        const x = 47 + (84 - 47) * fly;
        const y = 34 + (17 - 34) * fly;
        glow(GLOW.spark, x, y, 10, 0.4);
        card(x - 5, y - 4, 10, 8, 1.4, 0.9);
      }

      /* three days a week, which is the whole point of it */
      for (let i = 0; i < 7; i += 1) {
        const on = i === 0 || i === 2 || i === 4;
        const now = on && [0, 2, 4][day] === i;
        const k = now ? at(u, 0.88, 0.94) : 0;
        const x = 70 + i * 4;
        rr(x, 44, 2.6, 2.6, 0.8);
        if (on) paint(LIME, 0.55 + k * 0.45);
        else edge(RULE, 0.95, 1);
        if (k > 0.1) glow(GLOW.lime, x + 1.3, 45.3, 4.4, k * 0.45);
      }
      bar(70, 50, 26, 1.4, 0.16);
      for (let i = 0; i < 3; i += 1) {
        const y = 54 + i * 4;
        const on = i <= day;
        bar(70, y, 2.4, 2.4, on ? 0.6 : 0.18, on ? LIME : INK);
        bar(74, y + 0.4, 20, 1.6, on ? 0.34 : 0.14);
      }
    }

    /** 4 — the clone answering a customer out of your own pages */
    function chatbot(t: number) {
      const span = 8;
      const u = (t % span) / span;
      const pick = Math.floor(t / span) % 3;

      /* your company, as the clone knows it */
      for (let i = 0; i < 3; i += 1) {
        const y = 5 + i * 20;
        const on = i === pick ? beat(u, 0.18, 0.46) : i === (pick + 1) % 3 ? beat(u, 0.6, 0.84) : 0;
        sheet(54, y, 44, 16, on);
        if (on > 0.05) {
          bend(54, y + 8, 48, y + 8, 44, 30, on * 0.8, LIME, 1.1);
          const k = at(u, i === pick ? 0.2 : 0.62, i === pick ? 0.3 : 0.7);
          if (k > 0.02 && k < 0.98) spark(...onBend(54, y + 8, 48, y + 8, 44, 30, k));
        }
      }

      /* the phone it is answering on */
      phone(4, 2, 38, 64);
      c!.save();
      rr(6, 6, 34, 58, 2.6);
      c!.clip();

      /* the clone's own line at the top */
      dot(10, 10, 2.4, 0.9, LIME);
      glow(GLOW.lime, 10, 10, 5, 0.18 + Math.sin(t * 3) * 0.08);
      bar(14.4, 9, 14, 1.8, 0.5);
      bar(14.4, 12, 9, 1.4, 0.26);
      seg(6, 16, 40, 16, 0.5, RULE, 1);

      /* the customer asks */
      const q1 = at(u, 0.04, 0.12);
      const lift = at(u, 0.56, 0.72) * 13;
      c!.save();
      c!.translate(0, -lift);
      card(19, 20 + (1 - q1) * 4, 19, 10, 2.4, 0, BLUE, q1);
      bar(21.4, 23.4, 14 * q1, 1.7, 0.6 * q1, INK);
      bar(21.4, 26.4, 9 * q1, 1.7, 0.4 * q1, INK);

      /* it looks it up, then writes back */
      const think = beat(u, 0.14, 0.3);
      if (think > 0.05)
        for (let i = 0; i < 3; i += 1)
          dot(10 + i * 3.4, 36, 1.1, 0.3 + Math.max(0, Math.sin(t * 7 - i * 0.9)) * 0.6 * think, LIME);
      const a1 = at(u, 0.3, 0.4);
      card(7, 33, 27, 16, 2.4, 0.45 * a1, LIME, a1);
      for (let i = 0; i < 3; i += 1) {
        const k = at(u, 0.36 + i * 0.05, 0.42 + i * 0.05);
        bar(9.4, 36.4 + i * 4, (22 - i * 4) * k, 1.7, 0.6 * a1, i === 0 ? SPARK : INK);
      }

      /* and the next one is already in */
      const q2 = at(u, 0.6, 0.68);
      card(21, 53, 17, 9, 2.4, 0, BLUE, q2);
      bar(23.4, 56, 12 * q2, 1.7, 0.6 * q2, INK);
      const a2 = at(u, 0.78, 0.88);
      card(7, 65, 25, 12, 2.4, 0.45 * a2, LIME, a2);
      bar(9.4, 68, 20 * at(u, 0.82, 0.92), 1.7, 0.6 * a2, SPARK);
      c!.restore();
      c!.restore();
    }

    /** 5 — the site assembling itself, then folding onto a phone */
    function siti(t: number) {
      const span = 8.6;
      const u = (t % span) / span;

      const head = win(2, 3, 68, 62);
      c!.save();
      rr(2, 3 + head, 68, 62 - head, 0);
      c!.clip();
      const scroll = at(u, 0.52, 0.72) * 24;
      c!.save();
      c!.translate(0, -scroll);

      /* the blocks, snapping into place one after another */
      const blocks: Array<[number, number, number, number, string]> = [
        [6, 12, 60, 5, LIME],
        [6, 20, 38, 20, BLUE],
        [47, 21, 19, 3.4, LIME],
        [47, 27, 14, 2.6, LIME],
        [6, 44, 18.6, 15, LIME],
        [26.8, 44, 18.6, 15, LIME],
        [47.4, 44, 18.6, 15, LIME],
        [6, 63, 28, 15, BLUE],
        [38, 63, 28, 15, LIME],
        [6, 82, 60, 6, LIME],
      ];
      blocks.forEach(([x, y, bw, bh, tint], i) => {
        const k = at(u, 0.08 + i * 0.035, 0.16 + i * 0.035);
        if (k <= 0.01) return;
        const s = 0.9 + 0.1 * k;
        const mx = x + bw / 2;
        const my = y + bh / 2;
        if (bh <= 4) {
          bar(mx - (bw * k) / 2, y, bw * k, bh, 0.5, i === 2 ? SPARK : INK);
          return;
        }
        if (tint === BLUE) {
          rr(mx - (bw * s) / 2, my - (bh * s) / 2, bw * s, bh * s, 2);
          paint(BLUE, 0.3 * k);
          rr(mx - (bw * s) / 2, my - (bh * s) / 2, bw * s, bh * s, 2);
          edge(BLUE, 0.55 * k, 1);
        } else {
          card(mx - (bw * s) / 2, my - (bh * s) / 2, bw * s, bh * s, 2, 0, LIME, k);
        }
      });
      /* the one thing a visitor is meant to press */
      const cta = at(u, 0.4, 0.48);
      if (cta > 0.01) {
        rr(47, 32, 17 * cta, 6, 3);
        paint(LIME, 0.85 * cta);
      }
      /* the nav's own links */
      for (let i = 0; i < 3; i += 1)
        bar(44 + i * 7, 14, 5, 1.6, at(u, 0.12, 0.2) * 0.4);
      c!.restore();
      c!.restore();

      /* someone scrolling it */
      const onPage = at(u, 0.46, 0.54) * (1 - at(u, 0.74, 0.8));
      pointer(36, 36 + at(u, 0.52, 0.72) * 14, onPage);

      /* the agent that lives in the corner of it */
      const bot = at(u, 0.86, 0.94);
      if (bot > 0.01) {
        glow(GLOW.lime, 62, 57, 9, bot * (0.2 + Math.sin(t * 4) * 0.08));
        c!.beginPath();
        c!.arc(62, 57, 4.4, 0, Math.PI * 2);
        paint(BODY, 0.95 * bot);
        c!.beginPath();
        c!.arc(62, 57, 4.4, 0, Math.PI * 2);
        edge(LIME, 0.9 * bot, 1.2);
        dot(60.4, 56.4, 0.8, bot, SPARK);
        dot(63.6, 56.4, 0.8, bot, SPARK);
        bar(60, 59, 4, 1.2, bot * 0.7, LIME);
      }

      /* and the same page, on a phone */
      const ph = at(u, 0.74, 0.84);
      if (ph > 0.01) {
        const x = 76 + (1 - ph) * 24;
        phone(x, 8, 22, 50, ph);
        c!.save();
        rr(x + 1.6, 12, 18.8, 42, 2);
        c!.clip();
        card(x + 3, 14, 16, 3.4, 1, 0, LIME, ph);
        rr(x + 3, 19, 16, 12, 1.6);
        paint(BLUE, 0.3 * ph);
        rr(x + 3, 19, 16, 12, 1.6);
        edge(BLUE, 0.5 * ph, 1);
        bar(x + 3, 33, 13, 1.8, 0.4 * ph);
        rr(x + 3, 37, 9, 4, 2);
        paint(LIME, 0.8 * ph);
        card(x + 3, 44, 16, 9, 1.6, 0, LIME, ph);
        c!.restore();
      }
    }

    /** 6 — a week of posts, written one at a time and filling the grid */
    function social(t: number) {
      const span = 8.4;
      const SUB = 3;
      const loop = Math.floor(t / span);
      const u = (t % span) / span;
      const j = Math.min(SUB - 1, Math.floor(u * SUB));
      const v = u * SUB - j;
      const done = (loop * SUB + j) % 9;

      /* the grid it all goes into */
      const gx = 50;
      const gy = 10;
      const cell = 15;
      const gap = 1.5;
      const cellAt = (i: number): [number, number] => [
        gx + (i % 3) * (cell + gap),
        gy + Math.floor(i / 3) * (cell + gap),
      ];
      for (let i = 0; i < 9; i += 1) {
        const [x, y] = cellAt(i);
        const land = i === done ? at(v, 0.78, 0.9) : i < done ? 1 : 0;
        rr(x, y, cell, cell, 2);
        paint(DEEP, 0.7);
        rr(x, y, cell, cell, 2);
        edge(RULE, 0.7, 1);
        if (land <= 0.01) continue;
        const tint = i % 4 === 3 ? BLUE : LIME;
        card(x, y, cell, cell, 2, land * (i === done ? 0.8 : 0.16), tint, land);
        rr(x + 2, y + 2, cell - 4, 7, 1.4);
        paint(tint, 0.26 * land);
        bar(x + 2, y + 11, (cell - 4) * land, 1.5, 0.42 * land);
        bar(x + 2, y + 13.4, (cell - 7) * land, 1.5, 0.3 * land);
        if (i === done && land < 0.99) glow(brushOf(tint), x + cell / 2, y + cell / 2, cell, 0.3);
      }

      /* the thing that writes them */
      card(2, 8, 42, 52, 2.6, 0.1);
      const pic = at(v, 0.04, 0.16);
      rr(5, 12, 36, 16, 2);
      paint(BLUE, 0.3 * pic);
      rr(5, 12, 36, 16, 2);
      edge(BLUE, 0.5 * pic, 1);
      if (pic > 0.4) {
        c!.beginPath();
        c!.arc(12, 18, 2, 0, Math.PI * 2);
        paint(SPARK, 0.45);
        c!.beginPath();
        c!.moveTo(5, 28);
        c!.lineTo(16, 19);
        c!.lineTo(26, 28);
        edge(SPARK, 0.4, 1);
      }
      /* the caption, word by word */
      const words = [6, 9, 5, 11, 7, 8, 6, 10, 4];
      let x = 5;
      let y = 33;
      for (let i = 0; i < words.length; i += 1) {
        const k = at(v, 0.2 + i * 0.045, 0.26 + i * 0.045);
        const len = words[(i + j * 3) % words.length];
        if (x + len > 41) {
          x = 5;
          y += 5;
        }
        bar(x, y, len * k, 2, 0.5);
        if (k > 0.02 && k < 0.98) bar(x + len * k + 0.8, y - 0.8, 0.9, 3.6, 0.85, SPARK);
        x += len + 2.2;
      }
      /* the tags, then it is gone */
      const tags = at(v, 0.62, 0.7);
      rr(5, 50, 13 * tags, 5, 2.5);
      paint(LIME, 0.22 * tags);
      rr(5, 50, 13 * tags, 5, 2.5);
      edge(LIME, 0.6 * tags, 1);
      rr(20, 50, 9 * tags, 5, 2.5);
      paint(LIME, 0.22 * tags);
      rr(20, 50, 9 * tags, 5, 2.5);
      edge(LIME, 0.6 * tags, 1);

      /* and the flight into the grid */
      const fly = at(v, 0.7, 0.84);
      if (fly > 0.01 && fly < 0.99) {
        const [tx, ty] = cellAt(done);
        const px = 23 + (tx + cell / 2 - 23) * fly;
        const py = 34 + (ty + cell / 2 - 34) * fly;
        glow(GLOW.spark, px, py, 11, 0.42);
        card(px - 5, py - 5, 10, 10, 1.6, 0.9);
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

    /* the panel's own ruled paper, drawn full-bleed under every scene */
    function grid() {
      const step = Math.max(22, w / 11);
      c!.strokeStyle = RULE;
      c!.lineWidth = 1;
      c!.globalAlpha = 0.4;
      for (let x = step; x < w; x += step) {
        c!.beginPath();
        c!.moveTo(Math.round(x) + 0.5, 0);
        c!.lineTo(Math.round(x) + 0.5, h);
        c!.stroke();
      }
      for (let y = step; y < h; y += step) {
        c!.beginPath();
        c!.moveTo(0, Math.round(y) + 0.5);
        c!.lineTo(w, Math.round(y) + 0.5);
        c!.stroke();
      }
      c!.globalAlpha = 1;
    }

    function draw(now: number) {
      if (!clock.current) clock.current = now;
      const t = (now - clock.current) / 1000;
      c!.clearRect(0, 0, w, h);
      grid();
      enter();
      PAINT[SCENES[want.current]](t);
      leave();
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
      c!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(4200);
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

    if (still) draw(4200);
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
