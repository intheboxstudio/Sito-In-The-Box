"use client";

/**
 * The object each service chapter is shown through. Every chapter gets a
 * different kind of object on purpose: six of the same thing would read as six
 * features in a grid, which is the thing this page exists not to be.
 */

const LEAVES_YOUR_DESK = [
  "Rispondere alle stesse domande dei clienti",
  "Inserire a mano fatture e documenti nel gestionale",
  "Ricordarsi i solleciti e i follow-up dei preventivi",
  "Controllare le scorte e riordinare dal fornitore",
];

const ONE_FLOW = [
  ["Un contatto compila il modulo sul sito", "alle 23:40"],
  ["Entra nel CRM, riceve la mail di benvenuto, il team la notifica", "in due secondi"],
  ["Nessuno ha aperto il computer", "mai"],
];

const CHAT_QUESTIONS = [
  "Quanto costa un agente AI?",
  "In quanto tempo è operativo?",
  "Funziona anche su WhatsApp?",
];

const SOCIAL_DELIVERABLES = [
  "Piano editoriale",
  "Grafiche e reel",
  "Caption e copy",
  "Landing e funnel",
  "Campagne ADS su Meta",
];

function askTheAssistant(question: string) {
  window.dispatchEvent(
    new CustomEvent("open-chat-widget", { detail: { ask: question } }),
  );
}

export default function ChapterObject({ slug }: { slug: string }) {
  if (slug === "agenti-ai-su-misura") {
    return (
      <ul className="mt-lg border-t border-rule">
        {LEAVES_YOUR_DESK.map((item) => (
          <li
            key={item}
            data-reveal
            className="border-b border-rule py-sm text-sm text-ink-2"
          >
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (slug === "automazione-aziendale") {
    return (
      <dl className="mt-lg border-t border-rule">
        {ONE_FLOW.map(([what, when]) => (
          <div
            key={what}
            data-reveal
            className="flex items-baseline justify-between gap-md border-b border-rule py-sm"
          >
            <dt className="text-sm text-ink-2">{what}</dt>
            <dd className="num shrink-0 text-sm text-muted">{when}</dd>
          </div>
        ))}
      </dl>
    );
  }

  if (slug === "blog-automatici") {
    return (
      <p className="mt-lg border-t border-rule pt-md text-sm text-ink-2">
        Gira da mesi per la{" "}
        <a
          href="https://parafarmaciaemy.it"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-current"
        >
          Parafarmacia Emy
        </a>
        : tre articoli a settimana su omeopatia e naturopatia, ognuno chiuso dal
        consiglio di tre prodotti in vendita in farmacia. Anche il blog di
        questo sito è scritto così.
      </p>
    );
  }

  if (slug === "chatbot-cloni-aziendali") {
    return (
      <div className="mt-lg border-t border-rule pt-md">
        <p className="text-sm text-ink-2">
          L’assistente di questo sito è uno di questi. Provalo: scegli una
          domanda e ti risponde davvero.
        </p>
        <div className="mt-sm flex flex-col items-start gap-xs">
          {CHAT_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => askTheAssistant(question)}
              className="min-h-11 rounded-full border border-rule bg-base-3 px-md text-sm text-ink transition-colors duration-200 hover:border-accent hover:text-accent active:translate-y-px"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (slug === "siti-internet") {
    return (
      <p className="mt-lg border-t border-rule pt-md text-sm text-ink-2">
        Questo sito è uno di questi: il blog lo scrive un agente, la chat
        risponde da sola, il modulo contatti fa partire il resto. Stessa cosa
        per un sito vetrina, una landing per le ADS o un e-commerce.
      </p>
    );
  }

  if (slug === "social-media-copywriting") {
    return (
      <ul className="mt-lg flex flex-wrap gap-x-md gap-y-2 border-t border-rule pt-md text-sm text-ink-2">
        {SOCIAL_DELIVERABLES.map((item, i) => (
          <li key={item} className="flex items-center gap-md">
            {i > 0 && (
              <span aria-hidden="true" className="h-3 w-px bg-rule" />
            )}
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return null;
}
