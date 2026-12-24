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
        <h2 data-reveal>Cosa sparisce dalla tua settimana.</h2>
        <p className="lead mt-lg max-w-[44ch] text-ink-2" data-reveal>
          Da sinistra a destra: quello che fai adesso a mano, e cosa resta
          quando il sistema è acceso.
        </p>

        <div className="swap mt-3xl">
          {CASES.map((item) => (
            <article key={item.who} className="swap__card panel" data-reveal>
              <h3 className="font-display text-[clamp(1.35rem,2vw,1.75rem)] tracking-[-0.03em] text-ink">
                {item.who}
              </h3>

              <p className="swap__gone">{item.gone}</p>

              <p className="swap__arrow" aria-hidden="true">
                <span />
              </p>

              <p className="swap__instead">{item.instead}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
