"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CONTACT } from "@/data/contact";
import { createStrandField, type Field } from "./cinema/strandField";
import { Track, piecewise, window4 } from "./cinema/tracks";

/* tan(30deg / 2): the camera's half-height one unit from the lens. */
const HALF_H = 0.2679491924;

/**
 * The opening act: the studio's own chain, played by scrolling.
 *
 * One field of strands becomes every shape in the story — the sources
 * arriving, the agent gathering them, the piece going out, the chain closing
 * on itself — because each shape is the same 420 strands under different
 * numbers. Nothing is swapped, so scrolling back plays it in reverse.
 *
 * The words are ordinary server-rendered HTML and the canvas is decorative.
 * Without JavaScript the five moments simply stack down the page and every
 * one of them reads; the act only becomes a sticky stage once `.js` is set.
 * A visitor who cannot see the film must still get the whole pitch.
 */

/* Scroll, in story units. One unit is 0.26 of a screen. */
const UNITS = 18;
const UNIT_FRACTION = 0.26;

/* Flat where there is something to read, steep between: the film has to wait
   for the sentence, or the whole thing feels like a slider. */
const storyTime = piecewise(
  [0, 3, 4, 7, 8, 11, 12, 15, 16, 18],
  [0, 2.4, 4.6, 6.8, 8.6, 10.6, 12.6, 14.6, 16.4, 18],
);

const T = {
  /* The bundle sits right, sweeps left, comes back, goes left again and
     lands in the middle. The words always take the side it has just left,
     which is the one rule the craft notes put above all others: text and
     subject never share a spot.

     These are fractions of the screen, not world units. A portrait phone is
     a quarter as wide in world space as a laptop, so world numbers put the
     whole fan off the side of the screen and leave the visitor a black
     rectangle. Fractions survive any window. */
  originX: new Track([
    [0, 1.08], [3.4, 1.08], [4.2, -0.06], [7.1, -0.06],
    [7.9, 1.04], [11.0, 1.04], [11.9, -0.02], [15.0, -0.02],
    [15.9, 0.5], [18, 0.5],
  ]),
  /* Aiming the whole bundle, rather than each strand, keeps the droop term
     meaning "down" however the fan is turned. */
  base: new Track([
    [0, Math.PI], [3.4, Math.PI], [4.2, 0], [7.1, 0],
    [7.9, Math.PI], [11.0, Math.PI], [11.9, 0], [15.0, 0],
    [15.9, Math.PI], [18, Math.PI],
  ]),
  originY: new Track([[0, 0.41], [7, 0.56], [11, 0.42], [14, 0.53], [18, 0.5]]),
  spread: new Track([
    [0, 2.1], [3, 2.0], [6, 1.15], [8, 0.42], [10, 0.5],
    [12, 1.75], [14, 2.0], [15.5, 1.2], [18, 0.4],
  ]),
  /* A fraction of the half-width, so the bundle covers the same share of any
     screen. Short enough that it stays on its own half: a strand that reaches
     the far side lands on the words, whatever the gradient does. */
  length: new Track([
    [0, 0.58], [3.4, 0.64], [5.5, 0.84], [9.5, 0.86], [13.5, 0.9], [18, 1.0],
  ]),
  droop: new Track([[0, 0.35], [5, 0.5], [8, 0.15], [11, 0.9], [13, 1.0], [15, 0.3], [18, 0.05]]),
  curl: new Track([[0, 0.5], [6, 0.35], [9, 0.1], [12, 0.5], [18, 0.2]]),
  waveAmp: new Track([[0, 0.16], [4, 0.2], [8, 0.09], [11, 0.17], [15, 0.12], [18, 0.06]]),
  camZ: new Track([[0, 6], [3, 5.9], [5, 5.0], [8, 4.7], [11, 5.4], [14.5, 6.0], [18, 8.2]]),
  focus: new Track([[0, 6], [5, 5.0], [8, 4.7], [12, 5.6], [18, 7.6]]),
  dof: new Track([[0, 1.6], [4, 2.4], [8, 1.2], [12, 2.0], [18, 2.6]]),
  width: new Track([[0, 2.0], [6, 1.8], [9, 1.6], [12, 2.2], [15, 2.6], [18, 3.0]]),
  alpha: new Track([[0, 1], [16.6, 1], [18, 0.3]]),
  ring: new Track([[0, 0], [14.2, 0], [15.6, 0.75], [17, 1], [18, 1]]),
  /* A fraction of the half-height, like everything else here. */
  ringRadius: new Track([[0, 0.08], [15, 0.2], [16.5, 0.46], [18, 0.56]]),
  twist: new Track([[0, 0], [15.5, 0], [18, 2.2]]),
};

/* Each moment's window on the scroll, in story units: in from, in to, out
   from, out to. Reading back up reverses them at no extra cost. */
const MOMENTS: readonly (readonly [number, number, number, number])[] = [
  [-1, 0, 2.6, 3.4],
  [3.6, 4.4, 6.6, 7.4],
  [7.6, 8.4, 10.6, 11.4],
  [11.6, 12.4, 14.6, 15.4],
  [15.6, 16.4, 19, 20],
];

export default function OpeningAct() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const moments = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    const wrap = moments.current;
    if (!el || !cv || !wrap) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(
      wrap.querySelectorAll<HTMLElement>("[data-moment]"),
    );

    const field: Field | null = createStrandField(cv, {
      body: "#b1ea57",
      deep: "#86d43d",
      hot: "#e2feb8",
      stage: "#020f0f",
    });
    if (field) cv.dataset.live = "true";

    let raf = 0;
    let last = performance.now();
    let born = performance.now();
    let sSm = 0;
    let visible = true;

    const size = () => {
      const r = cv.getBoundingClientRect();
      field?.resize(r.width, r.height, window.devicePixelRatio || 1);
    };
    size();

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
      },
      { rootMargin: "120px" },
    );
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 64);
      last = now;
      if (!visible) return;

      const unit = window.innerHeight * UNIT_FRACTION;
      const top = el.getBoundingClientRect().top;
      const goal = Math.max(0, Math.min(UNITS, -top / unit));

      /* An exponential follow, so the picture glides instead of snapping to
         the wheel. Under reduced motion it tracks the scroll exactly. */
      sSm = still.matches ? goal : goal + (sSm - goal) * Math.exp(-dt / 150);

      const s = sSm;
      const tau = storyTime(s);

      for (let i = 0; i < cards.length; i += 1) {
        const w = MOMENTS[i];
        const k = window4(s, w[0], w[1], w[2], w[3]);
        const card = cards[i];
        card.style.opacity = String(k);
        card.style.transform = `translate3d(0, ${(1 - k) * 2.4}rem, 0)`;
        card.style.pointerEvents = k > 0.55 ? "auto" : "none";
        card.setAttribute("aria-hidden", k > 0.2 ? "false" : "true");
      }

      if (!field) return;

      /* The strands grow once, on load, in seconds — not on scroll. A hero
         that is empty until the visitor scrolls has already lost them. */
      const intro = still.matches
        ? 1
        : Math.min(1, (now - born) / 2200) ** 0.7;

      /* Screen fractions into world units, with this frame's own shape.
         Portrait gets a longer, narrower bundle and sits it in the upper
         half, because on a phone the words live along the bottom edge. */
      const camZ = T.camZ.at(tau);
      const aspect = cv.clientWidth / Math.max(1, cv.clientHeight);
      const portrait = aspect < 1;
      const hh = HALF_H * camZ;
      const hw = hh * aspect;
      const fy = portrait
        ? T.originY.at(tau) * 0.62 + 0.04
        : T.originY.at(tau);

      field.draw(
        {
          originX: (T.originX.at(tau) - 0.5) * 2 * hw,
          originY: (0.5 - fy) * 2 * hh,
          spread: T.spread.at(tau) * (portrait ? 0.85 : 1),
          length: T.length.at(tau) * hw * (portrait ? 1.75 : 1),
          droop: T.droop.at(tau),
          curl: T.curl.at(tau),
          waveAmp: T.waveAmp.at(tau),
          reveal: intro,
          density: still.matches ? 1 : Math.min(1, 0.35 + intro * 0.8),
          camZ,
          focus: T.focus.at(tau),
          dof: T.dof.at(tau),
          width: T.width.at(tau),
          alpha: T.alpha.at(tau),
          base: T.base.at(tau),
          ring: T.ring.at(tau),
          ringRadius: T.ringRadius.at(tau) * hh * (portrait ? 0.8 : 1),
          twist: T.twist.at(tau),
        },
        still.matches ? 0 : now / 1000,
      );
    };

    raf = requestAnimationFrame(frame);
    const onResize = () => {
      size();
      born = performance.now() - 2200;
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      field?.dispose();
    };
  }, []);

  return (
    <div ref={host} className="act" id="top">
      <div className="act__stage">
        <canvas ref={canvas} className="act__canvas" aria-hidden="true" />

        <div ref={moments} className="act__moments">
          <div className="act__moment act__moment--hero" data-moment="0">
            <h1>
              Agenti che lavorano{" "}
              <span className="act__em">a ufficio chiuso.</span>
            </h1>
            <p className="lead mt-lg text-ink-2">
              Agenti, automazioni e contenuti che lavorano mentre tu non ci sei.
            </p>
            <div className="act__actions mt-xl">
              <Link href={CONTACT.primaryHref} className="btn">
                {CONTACT.primaryLabel}
              </Link>
              <a href="#servizi" className="btn btn--quiet">
                Guarda i sistemi in azione
              </a>
            </div>
          </div>

          <div className="act__moment act__moment--right" data-moment="1">
            <h2>Prima, legge tutto.</h2>
            <p className="mt-md text-ink-2">
              Web, feed, documenti. Le stesse fonti che apriresti tu, solo che
              non smette mai e non ne salta una.
            </p>
          </div>

          <div className="act__moment act__moment--left" data-moment="2">
            <h2>Poi decide.</h2>
            <p className="mt-md text-ink-2">
              Sceglie cosa conta davvero, scarta il resto e scrive il pezzo.
              Nessuno gli dice quale argomento: lo trova.
            </p>
            <Link href="/servizi/blog-automatici" className="act__link mt-lg">
              Come scrive un agente
            </Link>
          </div>

          <div className="act__moment act__moment--right" data-moment="3">
            <h2>E intanto parla.</h2>
            <p className="mt-md text-ink-2">
              Pubblica, racconta sui social, risponde ai clienti e prende gli
              appuntamenti. Tre mestieri, nessuna persona in più.
            </p>
            <div className="act__pair mt-lg">
              <Link href="/servizi/social-media-copywriting" className="act__link">
                Social e copy
              </Link>
              <Link href="/servizi/chatbot-cloni-aziendali" className="act__link">
                Chatbot e cloni
              </Link>
            </div>
          </div>

          <div className="act__moment act__moment--centre" data-moment="4">
            <h2>Poi ricomincia, da solo.</h2>
            <p className="mt-md max-w-[42ch] text-ink-2">
              Il giro si chiude e riparte. È per questo che si chiama sistema e
              non campagna.
            </p>
            <div className="act__actions mt-xl">
              <Link href={CONTACT.primaryHref} className="btn">
                {CONTACT.primaryLabel}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
