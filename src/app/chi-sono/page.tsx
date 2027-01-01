import type { Metadata } from "next";
import Link from "next/link";
import About from "@/components/About";
import PageHead from "@/components/PageHead";
import Words from "@/components/Words";
import { SERVICES } from "@/data/services";

export const metadata: Metadata = {
  title: "Chi sono | IN THE BOX STUDIO",
  description:
    "Marco Losso, perito informatico con sede a Reggio Emilia, esperto in intelligenza artificiale, agenti IA e automazioni aziendali per clienti in tutta Italia.",
  alternates: {
    canonical: "/chi-sono",
  },
};

export default function ChiSonoPage() {
  return (
    <main>
      <PageHead
        title="Chi sono"
        lead="Un perito informatico a Reggio Emilia che costruisce agenti AI, automazioni e contenuti per aziende e professionisti in tutta Italia."
      />
      <About />

      {/*
        The page was 111 words and led nowhere: the one page a visitor opens to
        decide whether to trust someone ended in a full stop. Nothing here is
        new copy — the service lines and the three systems are already published
        elsewhere on the site. Gathered here, each one is also a way further in.
      */}
      <section className="py-[var(--section-gap-s)]">
        <div className="container">
          <h2 className="head-words" data-reveal>
            <Words text="Cosa costruisco." />
          </h2>
          <p className="lead mt-lg max-w-[46ch] text-ink-2" data-reveal>
            Sei mestieri. Ognuno ha la sua pagina: cosa fa, come funziona, cosa
            serve per partire.
          </p>

          <ul className="mt-2xl grid gap-lg sm:grid-cols-2">
            {SERVICES.map((service) => (
              <li key={service.slug} data-reveal>
                <Link
                  href={`/servizi/${service.slug}`}
                  className="group block border-t border-rule pt-md"
                >
                  <span className="block text-ink transition-colors group-hover:text-accent">
                    {service.title}
                  </span>
                  <span className="mt-3xs block text-sm text-muted">
                    {service.homeLine}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-3xl max-w-[56ch] text-ink-2" data-reveal>
            Se preferisci vederle girare invece che leggerne, ce ne sono tre in
            produzione adesso. Il blog della Parafarmacia Emy lo scrive un
            agente tre volte a settimana, dal 2025, senza che nessuno in
            farmacia apra mai un editor. Il blog di questo sito funziona allo
            stesso modo. L&rsquo;assistente in basso a destra risponde sulle
            cose che faccio, e l&rsquo;ho costruito con gli stessi pezzi. Il
            terzo legge il mercato crypto e manda il report: il codice è
            pubblico su GitHub.
          </p>

          <p className="mt-xl flex flex-wrap gap-x-xl gap-y-sm" data-reveal>
            <Link
              href="/#progetti"
              className="text-ink underline decoration-rule underline-offset-4 transition-colors hover:text-accent"
            >
              Guarda i tre sistemi
            </Link>
            <Link
              href="/blog"
              className="text-ink underline decoration-rule underline-offset-4 transition-colors hover:text-accent"
            >
              Leggi quello che scrive l&rsquo;agente
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
