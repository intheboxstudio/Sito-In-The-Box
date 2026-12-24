import Words from "./Words";

const CASES = [
  {
    who: "Aziende e PMI",
    gone: "Il centralino che squilla a vuoto e la casella che si riempie di domande sempre uguali.",
    instead: "Un agente legge, risponde, prenota e passa al team solo quello che serve davvero.",
  },
  {
    who: "Liberi professionisti",
    gone: "Le sere passate a inserire fatture, ricordare solleciti e rincorrere preventivi.",
    instead: "Un flusso che archivia, sollecita e aggiorna il gestionale mentre tu lavori.",
  },
  {
    who: "Brand e creator",
    gone: "Il profilo fermo da tre settimane e il blog con l'ultimo articolo di gennaio.",
    instead: "Piano editoriale, contenuti e articoli che escono con costanza, anche quando tu non ci sei.",
  },
];

export default function Audience() {
  return (
    <section id="per-chi" className="bg-base-2 py-[var(--section-gap-s)]">
      <div className="container">
        <h2 className="head-words" data-reveal>
            <Words text="Cosa sparisce dalla tua settimana." />
          </h2>
        <p className="lead mt-lg max-w-[44ch] text-ink-2" data-reveal>
          Dall&rsquo;alto in basso: quello che fai adesso a mano, e cosa resta quando
          il sistema è acceso.
        </p>

        <div className="swap mt-3xl">
          {CASES.map((item) => (
            <article key={item.who} className="swap__card panel" data-reveal>
              <h3 className="font-display text-[clamp(1.35rem,2vw,1.75rem)] tracking-[-0.03em] text-ink">
                {item.who}
              </h3>

              <div className="swap__step">
                <p className="swap__label">Prima</p>
                <p className="swap__gone">{item.gone}</p>
              </div>

              <div className="swap__split" aria-hidden="true">
                <span />
              </div>

              <div className="swap__step swap__step--after">
                <p className="swap__label swap__label--on">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 13 13"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6.5 1.6v9.8M2.6 7.5l3.9 3.9 3.9-3.9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Con il sistema
                </p>
                <p className="swap__instead">{item.instead}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
