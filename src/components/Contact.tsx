import Link from "next/link";
import { CONTACT } from "@/data/contact";

export default function Contact() {
  return (
    <section id="contatti" className="border-t border-rule bg-paper-2 py-[var(--section-gap-s)]">
      <div className="container grid gap-xl lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-end">
        <div>
          <h2>Raccontami cosa ripeti ogni giorno.</h2>
          <p className="lead mt-lg text-ink-2">
            Ti dico se c’è qualcosa da automatizzare e da dove partirei.
            Rispondo io, di persona.
          </p>
        </div>

        <dl className="border-t border-rule">
          {CONTACT.whatsapp && (
            <div className="flex items-baseline justify-between gap-md border-b border-rule py-sm">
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
          <div className="flex items-baseline justify-between gap-md border-b border-rule py-sm">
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
          <div className="flex items-baseline justify-between gap-md border-b border-rule py-sm">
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
          <div className="flex items-baseline justify-between gap-md border-b border-rule py-sm">
            <dt className="text-sm text-muted">Dove</dt>
            <dd className="text-ink-2">{CONTACT.city}, per tutta Italia</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
