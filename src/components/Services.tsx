"use client";

import Link from "next/link";
import { SERVICES } from "@/data/services";
import ChapterObject from "./ChapterObject";

export default function Services() {
  return (
    <section id="servizi" className="py-[var(--section-gap)]">
      <div className="container sticky-stack">
        <div className="pane-sticky">
          <h2 data-reveal>Sei modi di togliersi lavoro dalle mani.</h2>
          <p className="lead mt-lg text-ink-2" data-reveal>
            Ognuno è un sistema che gira da solo una volta acceso. Sotto, cosa
            fa ciascuno e la prova che esiste.
          </p>

          <ol className="mt-xl hidden border-t border-rule lg:block" data-reveal>
            {SERVICES.map((service, i) => (
              <li key={service.slug} className="border-b border-rule">
                <a
                  href={`#servizio-${service.slug}`}
                  className="flex items-baseline gap-md py-sm text-sm text-ink-2 transition-colors duration-200 hover:text-accent"
                >
                  <span className="num w-6 shrink-0 text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {service.title}
                </a>
              </li>
            ))}
          </ol>
        </div>

        <div className="pane-scroll">
          {SERVICES.map((service, i) => (
            <article
              key={service.slug}
              id={`servizio-${service.slug}`}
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
