import Words from "./Words";
import Image from "next/image";
import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";

export default function About() {
  return (
    <section id="chi-sono" className="py-[var(--section-gap)]">
      <div className="container grid items-center gap-2xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <figure
          data-reveal
          className="photo photo--drift relative aspect-[4/5] w-full max-w-[22rem] overflow-hidden lg:max-w-none"
        >
          <Image
            src="/marco-losso.png"
            alt="Marco Losso"
            fill
            sizes="(min-width: 64rem) 40vw, (min-width: 40rem) 22rem, 100vw"
            className="object-cover"
          />
        </figure>

        <div className="about__say">
          <h2 className="head-words" data-reveal>
            <Words text="Marco Losso." />
          </h2>
          <p className="about__where" data-reveal>
            {`${CONTACT.city} — AI, automazioni e social media`}
          </p>
          <p className="lead mt-lg max-w-[46ch] text-ink-2" data-reveal>
            Tre mestieri che di solito stanno in tre persone diverse: chi
            progetta gli agenti AI e le automazioni, chi scrive i contenuti e
            manda avanti i social, chi costruisce il sito e lo tiene in piedi.
            Io li faccio tutti e tre, ed è il motivo per cui quello che consegno
            funziona come un pezzo solo.
          </p>
          <p className="mt-lg max-w-[52ch] text-ink-2" data-reveal>
            Lavoro in prima persona: niente account manager, niente ticket che
            si perdono per strada. Quando mi scrivi risponde chi ha progettato
            il sistema e scritto il codice. Da qui, per aziende in tutta Italia.
          </p>
          <Magnetic className="mt-2xl">
            <a href={CONTACT.primaryHref} className="btn">
              {CONTACT.primaryLabel}
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
