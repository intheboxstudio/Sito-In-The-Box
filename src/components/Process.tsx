const STEPS = [
  {
    title: "Chiamata conoscitiva",
    description:
      "Capiamo di cosa ha bisogno la tua azienda. Gratis, senza impegno, senza tecnicismi.",
  },
  {
    title: "Proposta chiara",
    description:
      "Cosa costruisco, in quanto tempo e quanto costa. Niente che spunti dopo.",
  },
  {
    title: "Sviluppo a vista",
    description:
      "Costruisco tenendoti aggiornato, così sai sempre a che punto siamo.",
  },
  {
    title: "Lancio e supporto",
    description:
      "Il sistema va online e resto lì per gli imprevisti e per i cambi di esigenze.",
  },
];

export default function Process() {
  return (
    <section id="come-lavoro" className="band-paper py-[var(--section-gap)]">
      <div className="container">
        <p className="max-w-[20ch] font-display text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.06] tracking-[-0.032em] text-ink">
          Nessun prezzo a listino. Quattro passaggi, e sai sempre dove siamo.
        </p>

        <ol className="mt-3xl grid gap-x-[var(--gap-columns)] gap-y-xl border-t border-rule sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="pt-lg">
              <span className="step-mark num text-sm">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-sm text-title">{step.title}</h3>
              <p className="mt-xs text-sm text-ink-2">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
