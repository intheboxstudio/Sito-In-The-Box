"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";
import { createStrandField, type Field } from "./cinema/strandField";
import { Track, window4 } from "./cinema/tracks";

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

/* Scroll, in story units. How tall a unit is belongs to the stylesheet: the
   story is stretched over whatever scroll the section actually has. */
const UNITS = 28;

/* Story time is scroll, one for one. The holds live in the keyframes
   themselves, so a beat that should feel slow is given more units rather
   than a second curve bent on top of the first. Each side-to-side move now
   spans three units instead of under one: the same distance travelled over
   nearly four times the scroll. */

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
    [0, 1.06], [4, 1.06], [7, -0.04], [10.5, -0.04],
    [13.5, 1.04], [17, 1.04], [20, -0.02], [22.5, -0.02],
    [25, 0.5], [28, 0.5],
  ]),
  /* Aiming the whole bundle, rather than each strand, keeps the droop term
     meaning "down" however the fan is turned. */
  base: new Track([
    [0, Math.PI], [4, Math.PI], [7, 0], [10.5, 0],
    [13.5, Math.PI], [17, Math.PI], [20, 0], [22.5, 0],
    [25, Math.PI], [28, Math.PI],
  ]),
  /* Near the middle of the frame throughout: an origin pushed up sprays the
     top half of the bundle straight off the top edge. */
  originY: new Track([[0, 0.5], [10.5, 0.52], [17, 0.43], [22.5, 0.46], [28, 0.5]]),
  /* Narrow enough to stay in frame. At 2.1 the outermost strands left the
     top of the screen, which reads as a crop rather than as a shape. */
  spread: new Track([
    [0, 1.45], [4, 1.4], [8, 1.05], [11, 0.5], [14, 0.55],
    [17, 1.25], [20, 1.45], [23, 0.95], [25, 0.5], [28, 0.4],
  ]),
  /* A fraction of the half-width, so the bundle covers the same share of any
     screen. Short enough that it stays on its own half: a strand that reaches
     the far side lands on the words, whatever the gradient does. */
  length: new Track([
    [0, 0.56], [4, 0.6], [8, 0.8], [14, 0.82], [20, 0.86], [25, 0.95], [28, 0.95],
  ]),
  droop: new Track([[0, 0.3], [7, 0.45], [11, 0.15], [17, 0.62], [20, 0.68], [23, 0.22], [28, 0.05]]),
  curl: new Track([[0, 0.45], [8, 0.3], [13, 0.1], [18, 0.45], [28, 0.2]]),
  waveAmp: new Track([[0, 0.15], [6, 0.18], [11, 0.08], [17, 0.15], [23, 0.1], [28, 0.06]]),
  camZ: new Track([[0, 6], [4, 5.9], [8, 5.2], [12, 4.9], [17, 5.4], [22, 6.0], [25, 7.6], [28, 8.0]]),
  focus: new Track([[0, 6], [8, 5.2], [12, 4.9], [18, 5.6], [28, 7.4]]),
  dof: new Track([[0, 1.6], [6, 2.2], [12, 1.2], [18, 2.0], [28, 2.6]]),
  width: new Track([[0, 2.0], [8, 1.8], [13, 1.6], [18, 2.2], [23, 2.6], [28, 3.0]]),
  alpha: new Track([[0, 1], [28, 1]]),
  ring: new Track([[0, 0], [21, 0], [23, 0.85], [24.6, 1], [28, 1]]),
  /* A fraction of the half-height, like everything else here. */
  ringRadius: new Track([[0, 0.08], [21.5, 0.2], [23.5, 0.46], [24.6, 0.54], [28, 0.54]]),
  twist: new Track([[0, 0], [22.5, 0], [24.6, 2.0], [28, 2.0]]),
  /* Keep scrolling past the closed ring and it comes apart, one strand at a
     time: each has its own moment inside this ramp, so the circle thins and
     frays away instead of dimming all at once. The ring closes a unit and a
     half earlier than it used to so this has nearly three units to play in:
     on a phone that is the difference between a fray and a flicker. */
  shed: new Track([[0, 0], [25, 0], [27.8, 1], [28, 1]]),
};

/* Each moment's window on the scroll, in story units: in from, in to, out
   from, out to. Reading back up reverses them at no extra cost. */
const MOMENTS: readonly (readonly [number, number, number, number])[] = [
  [-1, 0, 3.2, 4.4],
  [6.2, 7.4, 9.8, 11.0],
  [12.6, 13.8, 16.4, 17.6],
  [19.0, 20.2, 22.0, 23.2],
  [24.0, 25.0, 28, 29],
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

    /* The scroll the story is stretched over, in pixels: the section's own
       height less the screen the stage holds while it is stuck. Measuring it
       instead of counting screens is what makes a phone behave. The section
       is tall in `svh`, the viewport with the address bar showing, while
       `innerHeight` is the viewport once it has slid away — some 12% more.
       Counting screens therefore ran the story short by about three units
       and the ring was carried off the top before it could come apart. */
    const stage = cv.parentElement as HTMLElement;
    let span = 1;

    const size = () => {
      const r = cv.getBoundingClientRect();
      field?.resize(r.width, r.height, window.devicePixelRatio || 1);
      span = Math.max(1, el.offsetHeight - stage.offsetHeight);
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

      const top = el.getBoundingClientRect().top;
      const goal = Math.max(0, Math.min(UNITS, (-top / span) * UNITS));

      /* An exponential follow, so the picture glides instead of snapping to
         the wheel. Under reduced motion it tracks the scroll exactly. */
      sSm = still.matches ? goal : goal + (sSm - goal) * Math.exp(-dt / 150);

      const s = sSm;
      const tau = s;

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
          /* The ring is measured against the short side of the screen. On a
             laptop that is the height; on a phone it is the width, and
             measuring it against the height there drew a circle wider than
             the glass, so the visitor saw two arcs leaving the frame rather
             than a loop closing. */
          ringRadius: T.ringRadius.at(tau) * (portrait ? hw * 1.3 : hh),
          twist: T.twist.at(tau),
          shed: T.shed.at(tau),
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
              <Magnetic>
                <Link href={CONTACT.primaryHref} className="btn">
                  {CONTACT.primaryLabel}
                </Link>
              </Magnetic>
              <Magnetic>
                <a href="#servizi" className="btn btn--quiet">
                  Guarda i sistemi in azione
                </a>
              </Magnetic>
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
              <Magnetic>
                <Link href={CONTACT.primaryHref} className="btn">
                  {CONTACT.primaryLabel}
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
