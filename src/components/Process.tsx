import { CONTACT } from "@/data/contact";
import Magnetic from "./Magnetic";

const STEPS = [
  {
    title: "Chiamata conoscitiva",
    description:
      "Capiamo di cosa ha bisogno la tua azienda. Gratis, senza impegno, senza tecnicismi.",
    note: "30 minuti",
  },
  {
    title: "Proposta chiara",
    description:
      "Cosa costruisco, in quanto tempo e quanto costa. Niente che spunti dopo.",
    note: "Prezzo fisso, scritto",
  },
  {
    title: "Sviluppo a vista",
    description:
      "Costruisco tenendoti aggiornato, così sai sempre a che punto siamo.",
    note: "Vedi i progressi",
  },
  {
    title: "Lancio e supporto",
    description:
      "Il sistema va online e resto lì per gli imprevisti e per i cambi di esigenze.",
    note: "Non sparisco dopo",
  },
];

export default function Process() {
  return (
    <section id="come-lavoro" className="band-paper py-[var(--section-gap)]">
      <div className="container process">
        <div className="process__say">
          <h2 className="process__head" data-reveal>
            Nessun prezzo a listino. <span className="em">Quattro passaggi</span>,
            e sai sempre dove siamo.
          </h2>
          <p className="mt-xl max-w-[34ch] text-ink-2" data-reveal>
            Ogni sistema costa quello che serve a costruirlo. Te lo dico prima,
            per intero, e da lì non si muove.
          </p>
          <Magnetic className="mt-xl" >
            <a href={CONTACT.primaryHref} className="btn">
              {CONTACT.primaryLabel}
            </a>
          </Magnetic>
        </div>

        {/* the rail fills as the four steps go by */}
        <ol className="rail">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rail__step" data-reveal>
              <span className="step-mark" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="rail__body">
                <h3 className="text-title">{step.title}</h3>
                <p className="mt-xs text-ink-2">{step.description}</p>
                <p className="rail__note">{step.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
