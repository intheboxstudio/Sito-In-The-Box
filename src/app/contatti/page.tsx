import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import PageHead from "@/components/PageHead";
import { CONTACT } from "@/data/contact";

export const metadata: Metadata = {
  title: "Contatti | IN THE BOX STUDIO",
  description:
    "Scrivimi per parlare del tuo progetto di automazione o intelligenza artificiale. Con sede a Reggio Emilia, lavoro con aziende in tutta Italia.",
  alternates: {
    canonical: "/contatti",
  },
};

export default function ContattiPage() {
  return (
    <main>
      <PageHead
        title="Parliamo del tuo progetto"
        lead="Raccontami cosa ripeti ogni giorno e ti dico se c’è qualcosa da automatizzare. Rispondo io, di persona."
      />

      <div className="container page-body grid gap-2xl lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <ContactForm />

        <aside>
          <h2 className="text-title">Oppure, senza modulo</h2>
          <dl className="mt-lg border-t border-rule">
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
              <dt className="text-sm text-muted">LinkedIn</dt>
              <dd>
                <a
                  href={CONTACT.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
                >
                  intheboxstudio
                </a>
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-md border-b border-rule py-sm">
              <dt className="text-sm text-muted">Dove</dt>
              <dd className="text-ink-2">{CONTACT.city}, per tutta Italia</dd>
            </div>
          </dl>

          {/*
            A contact page is meant to be short, so this is not padding: it is
            the only way out of here for someone who arrived with a question
            rather than a project, and the page had none.
          */}
          <p className="mt-xl text-sm text-ink-2">
            Se invece hai una domanda prima di scrivere, la risposta sta
            probabilmente già nelle{" "}
            <Link
              href="/faq"
              className="text-ink underline decoration-rule underline-offset-4 transition-colors hover:text-accent"
            >
              domande frequenti
            </Link>
            .
          </p>
        </aside>
      </div>
    </main>
  );
}
