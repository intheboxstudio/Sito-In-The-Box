"use client";

import { useRef, type ReactNode } from "react";

/**
 * The control leans toward the pointer and springs back when it leaves.
 *
 * It moves with `transform` only, never a layout property, and the whole
 * effect is skipped for anyone who asked for reduced motion or is on a touch
 * screen, where there is no hover to answer.
 */
export default function Magnetic({
  children,
  strength = 0.28,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  function move(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  }

  function reset() {
    const el = ref.current;
    if (el) el.style.transform = "";
  }

  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={reset}
      onBlur={reset}
      className={`magnetic ${className}`}
    >
      {children}
    </span>
  );
}
