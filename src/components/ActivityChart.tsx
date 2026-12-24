"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type Week = { iso: string; label: string; count: number };

/**
 * The agent's own output, drawn from the real publishing history of this
 * site's blog: one column per week, with the line drawn the moment the chart
 * reaches the screen.
 *
 * Nothing here is illustrative. The counts come from the blog index at build
 * time, so if the agent skipped a week the chart shows the gap. The draw is a
 * stroke-dashoffset on the line and a scale on the points, both pure CSS, so
 * the browser keeps it on the compositor; under reduced motion the chart is
 * simply already drawn.
 *
 * Once drawn, a lit head travels the stroke on a loop, read off the path
 * itself with getPointAtLength, and each week's point flares as the head
 * reaches it: the agent is still running, and the chart says so.
 */
export default function ActivityChart({
  weeks,
  total,
}: {
  weeks: Week[];
  total: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const runnerRef = useRef<SVGGElement>(null);
  const halos = useRef<Array<SVGCircleElement | null>>([]);
  const sparks = useRef<Array<SVGCircleElement | null>>([]);
  const [live, setLive] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const W = 560;
  const H = 210;
  const padX = 10;
  const padTop = 26;
  const padBottom = 34;

  const geometry = useMemo(() => {
    const max = Math.max(3, ...weeks.map((w) => w.count));
    const stepX = weeks.length > 1 ? (W - padX * 2) / (weeks.length - 1) : 0;
    const pts = weeks.map((w, i) => ({
      x: padX + i * stepX,
      y: padTop + (1 - w.count / max) * (H - padTop - padBottom),
      ...w,
    }));
    // a gentle catmull-rom through the points, so the line reads as a trend
    let d = "";
    pts.forEach((p, i) => {
      if (i === 0) {
        d += `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        return;
      }
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      d += ` C${cx.toFixed(1)},${prev.y.toFixed(1)} ${cx.toFixed(1)},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    });
    const area = `${d} L${pts[pts.length - 1]?.x.toFixed(1)},${H - padBottom} L${pts[0]?.x.toFixed(1)},${H - padBottom} Z`;
    return { pts, d, area, max };
  }, [weeks]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Under reduced motion the stylesheet already shows the chart drawn, so
    // this only ever starts the animation; it never gates the content.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLive(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The travelling head. It starts once the stroke has finished drawing and
     then loops: position comes from the path, never from a second copy of the
     curve, so the light cannot drift off the line it is meant to be on. */
  useEffect(() => {
    if (!live) return;
    const path = lineRef.current;
    const runner = runnerRef.current;
    if (!path || !runner) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const length = path.getTotalLength();
    if (!length) return;

    // Where each week's point sits along the stroke. The curve is monotonic
    // in x, so bisecting on x converges on that point's own arc length.
    const stops = geometry.pts.map((p) => {
      let lo = 0;
      let hi = length;
      for (let i = 0; i < 20; i += 1) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).x < p.x) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    });

    const DRAW = 1700; // the stroke's own draw, out of globals.css
    const SWEEP = 4200;
    const REST = 1100;
    const CYCLE = SWEEP + REST;
    const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

    let raf = 0;
    let begin = 0;
    let next = 0;

    function flare(i: number) {
      halos.current[i]?.animate(
        [
          { opacity: 0.5, transform: "scale(1)" },
          { opacity: 0, transform: "scale(4.4)" },
        ],
        { duration: 820, easing: EASE }
      );
      sparks.current[i]?.animate(
        [{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 0 }],
        { duration: 900, easing: EASE }
      );
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!begin) begin = now + DRAW;
      const since = now - begin;
      if (since < 0) return;

      const t = since % CYCLE;
      if (t > SWEEP) {
        runner!.style.opacity = "0";
        next = 0;
        return;
      }
      const at = (t / SWEEP) * length;
      const p = path!.getPointAtLength(at);
      runner!.style.opacity = "1";
      runner!.setAttribute(
        "transform",
        `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`
      );
      while (next < stops.length && at >= stops[next]) {
        flare(next);
        next += 1;
      }
    }

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [live, geometry]);

  if (!weeks.length) return null;
  const shown = hover !== null ? geometry.pts[hover] : null;

  return (
    <div ref={ref} className={`chart ${live ? "is-live" : ""}`}>
      <div className="chart__head">
        <p className="chart__read">
          <span className="num chart__value">{shown ? shown.count : total}</span>{" "}
          <span className="chart__unit">
            {shown
              ? `${shown.count === 1 ? "articolo" : "articoli"}, settimana del ${shown.label}`
              : `articoli scritti e pubblicati dall'agente`}
          </span>
        </p>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart__svg"
        role="img"
        aria-label={`Articoli pubblicati dall'agente per settimana: ${weeks
          .map((w) => `${w.label}, ${w.count}`)
          .join("; ")}`}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
          {/* the head's glow, as a gradient rather than a filter: no raster
              pass, so the loop stays on the compositor */}
          <radialGradient id="chart-runner">
            <stop offset="0%" stopColor="var(--color-spark)" stopOpacity="0.95" />
            <stop offset="28%" stopColor="var(--color-accent)" stopOpacity="0.46" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {[0, 0.5, 1].map((t) => (
          <line
            key={t}
            x1={padX}
            x2={W - padX}
            y1={padTop + t * (H - padTop - padBottom)}
            y2={padTop + t * (H - padTop - padBottom)}
            className="chart__grid"
          />
        ))}

        <path d={geometry.area} className="chart__area" fill="url(#chart-fill)" />
        <path ref={lineRef} d={geometry.d} className="chart__line" />

        {geometry.pts.map((p, i) => (
          <g key={p.iso}>
            <circle
              ref={(el) => {
                halos.current[i] = el;
              }}
              cx={p.x}
              cy={p.y}
              r={4}
              className="chart__halo"
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={hover === i ? 5.5 : 3.5}
              className="chart__dot"
              style={{ ["--i" as string]: String(i) }}
            />
            <circle
              ref={(el) => {
                sparks.current[i] = el;
              }}
              cx={p.x}
              cy={p.y}
              r={2.2}
              className="chart__spark"
            />
            <rect
              x={p.x - 14}
              y={0}
              width={28}
              height={H}
              fill="transparent"
              onPointerEnter={() => setHover(i)}
            />
          </g>
        ))}

        <g ref={runnerRef} className="chart__runner">
          <circle r={13} fill="url(#chart-runner)" />
          <circle r={3.4} className="chart__runner-core" />
        </g>

        {geometry.pts.map((p, i) =>
          i % 2 === 0 || i === geometry.pts.length - 1 ? (
            <text key={`l-${p.iso}`} x={p.x} y={H - 10} className="chart__tick">
              {p.label}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
}
