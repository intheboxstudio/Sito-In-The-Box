import Words from "./Words";
import Link from "next/link";
import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";

export default function Contact() {
  return (
    <section id="contatti" className="border-t border-rule bg-base-2 py-[var(--section-gap-s)]">
      <div className="container grid gap-xl lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-end">
        <div>
          <h2 className="head-words" data-reveal>
            <Words text="Partiamo da quello che rifai ogni giorno." />
          </h2>
          <p className="lead mt-lg text-ink-2" data-reveal>
            Scrivimi la parte più ripetitiva del tuo lavoro: ti dico se si può
            togliere di mezzo, con cosa, e quanto ci vuole. E se non vale la
            pena, te lo dico lo stesso.
          </p>
          <Magnetic className="mt-xl">
            <a
              href={CONTACT.primaryHref}
              className="btn"
              {...(CONTACT.whatsapp
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {CONTACT.primaryLabel}
            </a>
          </Magnetic>
        </div>

        <dl className="border-t border-rule" data-reveal>
          {CONTACT.whatsapp && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-b border-rule py-sm">
              <dt className="text-sm text-muted">WhatsApp</dt>
              <dd>
                <a
                  href={CONTACT.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="num text-accent underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </dd>
            </div>
          )}
          <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-b border-rule py-sm">
            <dt className="text-sm text-muted">Email</dt>
            <dd>
              <a
                href={`mailto:${CONTACT.email}`}
                className="text-ink underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
              >
                {CONTACT.email}
              </a>
            </dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-b border-rule py-sm">
            <dt className="text-sm text-muted">Modulo</dt>
            <dd>
              <Link
                href="/contatti"
                className="text-ink underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
              >
                Scrivimi dal sito
              </Link>
            </dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-b border-rule py-sm">
            <dt className="text-sm text-muted">Dove</dt>
            <dd className="text-ink-2">{CONTACT.city}, per tutta Italia</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
