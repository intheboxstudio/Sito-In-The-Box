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
          <p className="about__eyebrow" data-reveal>
            {`${CONTACT.city} — AI Systems & Social Media`}
          </p>
          <h2 data-reveal>Marco Losso.</h2>
          <p className="lead mt-lg max-w-[46ch] text-ink-2" data-reveal>
            Unisco codice e comunicazione: progetto agenti AI e automazioni su
            misura, ma gestisco anche social e copywriting. È per questo che i
            sistemi che costruisco non si limitano a funzionare bene — sanno
            davvero come parlare ai tuoi clienti.
          </p>
          <p className="mt-lg max-w-[52ch] text-ink-2" data-reveal>
            Lavoro in prima persona, senza filtri: niente account manager e
            niente ticket infiniti. Quando mi scrivi, parli direttamente con chi
            ha progettato il sistema e scritto il codice.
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
