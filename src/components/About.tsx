import Image from "next/image";
import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";

export default function About() {
  return (
    <section id="chi-sono" className="py-[var(--section-gap)]">
      <div className="container grid items-center gap-2xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <figure data-reveal className="photo relative aspect-[4/5] w-full max-w-[22rem] overflow-hidden lg:max-w-none">
          <Image
            src="/marco-losso.png"
            alt="Marco Losso"
            fill
            sizes="(min-width: 64rem) 40vw, (min-width: 40rem) 22rem, 100vw"
            className="object-cover"
          />
        </figure>

        <div>
          <h2 data-reveal>Marco Losso, da {CONTACT.city}.</h2>
          <p className="lead mt-lg text-ink-2" data-reveal>
            Perito informatico. Costruisco agenti AI e automazioni, e gestisco
            social e copywriting: le due cose insieme, che è il motivo per cui i
            sistemi che consegno sanno anche come si parla a un cliente.
          </p>
          <p className="mt-md max-w-[62ch] text-ink-2" data-reveal>
            Lavoro da solo, quindi parli sempre con chi costruisce. Niente
            account manager, niente ticket: scrivi a me e ti risponde chi ha
            scritto il codice.
          </p>
          <Magnetic className="mt-xl">
            <a href={CONTACT.primaryHref} className="btn">
              {CONTACT.primaryLabel}
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
