"use client";

import Words from "./Words";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/data/services";
import ChapterObject from "./ChapterObject";
import ServiceMachine from "./ServiceMachine";

export default function Services() {
  const [active, setActive] = useState(0);
  const pane = useRef<HTMLDivElement>(null);

  /* whichever service is crossing the upper third of the view is the one
     being read, and the one the panel runs */
  useEffect(() => {
    const items = pane.current?.querySelectorAll("article.chapter");
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.i);
          if (!Number.isNaN(i)) setActive(i);
        }
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: 0 }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="servizi" className="py-[var(--section-gap)]">
      <div className="container sticky-stack">
        <div className="pane-sticky">
          <h2 className="head-words" data-reveal>
            <Words text="Sei modi di togliersi lavoro dalle mani." />
          </h2>
          <p className="lead mt-lg text-ink-2" data-reveal>
            Ognuno è un sistema che gira da solo una volta acceso. Sotto, cosa
            fa ciascuno e la prova che esiste.
          </p>

          <ServiceMachine index={active} />

          <ol className="index mt-lg hidden lg:block" data-reveal>
            {SERVICES.map((service, i) => (
              <li
                key={service.slug}
                className="index__row"
                data-on={i === active ? "" : undefined}
              >
                <a href={`#servizio-${service.slug}`} className="index__link">
                  <span className="index__tick" />
                  <span className="num index__num">{String(i + 1).padStart(2, "0")}</span>
                  {service.title}
                </a>
              </li>
            ))}
          </ol>
        </div>

        <div className="pane-scroll" ref={pane}>
          {SERVICES.map((service, i) => (
            <article
              key={service.slug}
              id={`servizio-${service.slug}`}
              data-i={i}
              className="chapter scroll-mt-[120px]"
              data-reveal
            >
              <h3 className="flex items-center gap-md">
                <span className="chapter__num shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {service.title}
              </h3>
              <p className="mt-md max-w-[48ch] text-ink-2">{service.homeLine}</p>

              <ChapterObject slug={service.slug} />

              <Link
                href={`/servizi/${service.slug}`}
                className="mt-lg inline-block text-sm text-accent underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
              >
                Come funziona nel dettaglio
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
