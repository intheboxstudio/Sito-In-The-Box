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
          <h2 data-reveal>Marco Losso.</h2>
          <p className="about__where" data-reveal>
            {`${CONTACT.city} — AI, automazioni e social media`}
          </p>
          <p className="lead mt-lg max-w-[46ch] text-ink-2" data-reveal>
            Un esperto di intelligenze artificiali e Agenti AI, un Social Media
            Manager e Copywriter, e un esperto nella creazione e manutenzione di
            siti internet WordPress e HTML.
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
