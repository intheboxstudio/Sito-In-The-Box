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
    <section id="per-chi" className="bg-paper-2 py-[var(--section-gap-s)]">
      <div className="container">
        <h2>Cosa sparisce dalla tua settimana.</h2>

        <dl className="mt-2xl border-t border-rule">
          {CASES.map((item) => (
            <div
              key={item.who}
              className="grid gap-sm border-b border-rule py-lg lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,5fr)] lg:items-baseline lg:gap-md"
            >
              <dt className="text-title font-display tracking-[-0.032em] text-ink">
                {item.who}
              </dt>
              <dd className="text-sm text-muted line-through decoration-rule">
                {item.gone}
              </dd>
              <dd className="text-sm text-ink-2">{item.instead}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
