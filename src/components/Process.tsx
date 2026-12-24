"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";

const STEPS = [
  {
    title: "Chiamata conoscitiva",
    description:
      "Capiamo di cosa ha bisogno la tua azienda. Gratis, senza impegno, senza tecnicismi.",
    note: "30 minuti",
  },
  {
    title: "Proposta chiara",
    description:
      "Cosa costruisco, in quanto tempo e quanto costa. Niente che spunti dopo.",
    note: "Prezzo fisso, scritto",
  },
  {
    title: "Sviluppo a vista",
    description:
      "Costruisco tenendoti aggiornato, così sai sempre a che punto siamo.",
    note: "Vedi i progressi",
  },
  {
    title: "Lancio e supporto",
    description:
      "Il sistema va online e resto lì per gli imprevisti e per i cambi di esigenze.",
    note: "Non sparisco dopo",
  },
];

type Rail = { top: number; height: number; marks: number[] };

/** how many plates the fill has reached, at progress `v` */
function passed(v: number, marks: number[]) {
  let n = 0;
  while (n < marks.length && v >= marks[n] - 0.002) n += 1;
  return n;
}

/**
 * The four steps, strung on a line the scroll fills.
 *
 * The line's two ends are measured off the first and last plate rather than
 * guessed in CSS, so it begins at the centre of 01 and stops at the centre of
 * 04 whatever the text does to the step heights. The fill is the section's own
 * scroll progress, smoothed by a spring; as it passes each plate that step
 * lights and its text arrives. With no script the measurement never happens,
 * the rail stays unmarked and all four steps are simply readable.
 */
export default function Process() {
  const listRef = useRef<HTMLOListElement>(null);
  const [rail, setRail] = useState<Rail | null>(null);
  const [reached, setReached] = useState(0);

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 78%", "end 62%"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.35,
  });

  /* The observer measures on its own first callback and again on every
     reflow, so the rail is never sized from the effect body and never from a
     stale layout. The section may already be behind the reader by then, so
     the plates it has passed are settled in the same pass. */
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const ro = new ResizeObserver(() => {
      const plates = Array.from(
        list.querySelectorAll<HTMLElement>(".step-mark")
      );
      if (plates.length < 2) return;
      const base = list.getBoundingClientRect();
      const centres = plates.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top - base.top + box.height / 2;
      });
      const top = centres[0];
      const height = centres[centres.length - 1] - top;
      if (height <= 0) return;
      const marks = centres.map((c) => (c - top) / height);
      setRail({ top, height, marks });
      setReached(passed(fill.get(), marks));
    });
    ro.observe(list);
    return () => ro.disconnect();
  }, [fill]);

  useMotionValueEvent(fill, "change", (v) => {
    if (!rail) return;
    const n = passed(v, rail.marks);
    setReached((prev) => (prev === n ? prev : n));
  });

  return (
    <section id="come-lavoro" className="band-paper py-[var(--section-gap)]">
      <div className="container process">
        <div className="process__say">
          <h2 className="process__head" data-reveal>
            Nessun prezzo a listino. <span className="em">Quattro passaggi</span>,
            e sai sempre dove siamo.
          </h2>
          <p className="mt-xl max-w-[34ch] text-ink-2" data-reveal>
            Ogni sistema costa quello che serve a costruirlo. Te lo dico prima,
            per intero, e da lì non si muove.
          </p>
          <Magnetic className="mt-xl" >
            <a href={CONTACT.primaryHref} className="btn">
              {CONTACT.primaryLabel}
            </a>
          </Magnetic>
        </div>

        <div className="rail-wrap">
          {rail ? (
            <div
              className="rail__track"
              style={{ top: rail.top, height: rail.height }}
              aria-hidden="true"
            >
              <motion.span className="rail__fill" style={{ scaleY: fill }} />
            </div>
          ) : null}

          <ol ref={listRef} className={`rail ${rail ? "rail--live" : ""}`}>
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className={`rail__step ${i < reached ? "is-active" : ""}`}
              >
                <span className="step-mark" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="rail__body">
                  <h3 className="text-title">{step.title}</h3>
                  <p className="mt-xs text-ink-2">{step.description}</p>
                  <p className="rail__note">{step.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
