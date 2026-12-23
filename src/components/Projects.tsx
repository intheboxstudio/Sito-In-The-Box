"use client";

const OTHER_WORK = [
  {
    title: "L'assistente di questo sito",
    kind: "Chatbot su misura",
    where: "qui, in basso a destra",
    line: "Conosce servizi, processo e FAQ dello studio e risponde con il tono del brand.",
    action: "chat" as const,
    href: "#",
  },
  {
    title: "Crypto Report Bot",
    kind: "Bot di analisi",
    where: "github.com/intheboxstudio",
    line: "Incrocia gruppi Telegram, profili X e canali YouTube con l'andamento reale dei mercati.",
    action: "link" as const,
    href: "https://github.com/intheboxstudio/report_crypto_bot",
  },
];

export default function Projects() {
  return (
    <section id="progetti" className="bg-paper-2 py-[var(--section-gap-s)]">
      <div className="container">
        <h2>Sistemi in produzione, non demo.</h2>

        <article className="mt-2xl grid gap-xl lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
          <div>
            <h3 className="text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.1]">
              Parafarmacia Emy
            </h3>
            <p className="mt-md max-w-[56ch] text-ink-2">
              Un agente cerca online i problemi reali su cui la gente fa
              domande, studia le fonti, scrive l’articolo con la sua
              immagine e lo pubblica. Tre volte a settimana, da mesi, senza che
              nessuno in farmacia apra un editor. Ogni pezzo si chiude con tre
              prodotti in vendita al banco.
            </p>
            <a
              href="https://parafarmaciaemy.it"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--quiet mt-lg whitespace-nowrap"
            >
              Leggi quello che ha scritto
            </a>
          </div>

          <dl className="border-t border-rule lg:mt-sm">
            <div className="flex justify-between gap-md border-b border-rule py-sm text-sm">
              <dt className="text-muted">Cosa fa</dt>
              <dd className="text-right text-ink-2">Blog scritto da un agente</dd>
            </div>
            <div className="flex justify-between gap-md border-b border-rule py-sm text-sm">
              <dt className="text-muted">Ritmo</dt>
              <dd className="num text-right text-ink-2">3 articoli a settimana</dd>
            </div>
            <div className="flex justify-between gap-md border-b border-rule py-sm text-sm">
              <dt className="text-muted">Lavoro umano</dt>
              <dd className="text-right text-ink-2">Nessuno, dopo l’avvio</dd>
            </div>
            <div className="flex justify-between gap-md border-b border-rule py-sm text-sm">
              <dt className="text-muted">Dove</dt>
              <dd className="text-right text-ink-2">parafarmaciaemy.it</dd>
            </div>
          </dl>
        </article>

        <ul className="mt-2xl border-t border-rule">
          {OTHER_WORK.map((work) => (
            <li key={work.title} className="border-b border-rule">
              <a
                href={work.href}
                {...(work.action === "chat"
                  ? {
                      onClick: (e: React.MouseEvent) => {
                        e.preventDefault();
                        window.dispatchEvent(new Event("open-chat-widget"));
                      },
                    }
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className="group grid gap-xs py-lg transition-colors duration-200 hover:text-accent lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,3fr)] lg:items-baseline lg:gap-md"
              >
                <h3 className="text-title">{work.title}</h3>
                <p className="text-sm text-ink-2">{work.line}</p>
                <span className="text-sm text-muted lg:text-right">{work.where}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
