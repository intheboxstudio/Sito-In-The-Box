import Words from "./Words";
import { getIndex } from "@/lib/blog/store";
import ActivityChart, { type Week } from "./ActivityChart";
import ChatLink from "./ChatLink";
import Magnetic from "./Magnetic";
import OpenSign from "./OpenSign";

/** Monday of the week a date falls in, as a UTC day key. */
function weekStart(iso: string): Date {
  const d = new Date(iso);
  const day = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day));
}

const SHORT = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/**
 * The last ten weeks of the agent's output, from the blog index itself.
 * A week the agent did not publish shows as a zero, because it was one.
 */
function lastWeeks(dates: string[], span = 10): Week[] {
  const counts = new Map<string, number>();
  for (const iso of dates) {
    const key = weekStart(iso).toISOString().slice(0, 10);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const thisWeek = weekStart(new Date().toISOString());
  const out: Week[] = [];
  for (let i = span - 1; i >= 0; i--) {
    const d = new Date(thisWeek);
    d.setUTCDate(d.getUTCDate() - i * 7);
    const key = d.toISOString().slice(0, 10);
    out.push({
      iso: key,
      label: `${d.getUTCDate()} ${SHORT[d.getUTCMonth()]}`,
      count: counts.get(key) ?? 0,
    });
  }
  return out;
}

export default async function Projects() {
  const posts = await getIndex({ revalidateSeconds: 300 });
  const weeks = lastWeeks(posts.map((p) => p.publishedAt));
  const hasRun = weeks.some((w) => w.count > 0);

  return (
    <section id="progetti" className="bg-base-2 py-[var(--section-gap-s)]">
      <div className="container">
        <h2 className="head-words" data-reveal>
            <Words text="Sistemi in produzione, non demo." />
          </h2>
        <p className="lead mt-lg max-w-[46ch] text-ink-2" data-reveal>
          Tre cose che girano adesso, mentre leggi questa pagina.
        </p>

        <OpenSign />

        <div className="bento mt-3xl">
          {/* the case, given the weight it deserves */}
          <article className="bento__lead panel" data-reveal>
            <h3 className="text-[clamp(1.6rem,2.8vw,2.5rem)] leading-[1.06] tracking-[-0.025em]">
              Un blog che si scrive da solo, tre volte a settimana.
            </h3>
            <p className="mt-sm text-sm text-muted">Parafarmacia Emy, dal 2025</p>
            <p className="mt-lg max-w-[54ch] text-ink-2">
              Un agente cerca online i problemi reali su cui la gente fa domande,
              studia le fonti, scrive l&rsquo;articolo con la sua immagine e lo
              pubblica. Da mesi, senza che nessuno in farmacia apra un editor.
              Ogni pezzo si chiude con tre prodotti in vendita al banco.
            </p>

            <dl className="mt-xl grid gap-x-lg gap-y-md sm:grid-cols-2">
              {[
                ["Cosa fa", "Blog scritto da un agente"],
                ["Ritmo", "3 articoli a settimana"],
                ["Lavoro umano", "Nessuno, dopo l'avvio"],
                ["Dove", "parafarmaciaemy.it"],
              ].map(([k, v], i) => (
                <div
                  key={k}
                  className="fact border-t border-rule pt-sm"
                  style={{ ["--i" as string]: i }}
                >
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-3xs text-ink">{v}</dd>
                </div>
              ))}
            </dl>

            <Magnetic className="mt-xl">
              <a
                href="https://www.parafarmaciaemy.it/blog/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                Leggi quello che ha scritto
              </a>
            </Magnetic>
          </article>

          {/* the proof, drawn live from this site's own blog */}
          {hasRun && (
            <article className="bento__chart panel" data-reveal>
              <h3 className="text-title">Lo stesso sistema, acceso qui.</h3>
              <p className="mt-xs text-sm text-muted">Il blog di questo sito</p>
              <ActivityChart
                weeks={weeks}
                total={weeks.reduce((n, w) => n + w.count, 0)}
              />
              <p className="mt-sm text-sm text-muted">
                Articoli pubblicati per settimana, dall&rsquo;indice reale del blog.
              </p>
            </article>
          )}

          <article className="bento__item panel" data-reveal>
            <h3 className="text-title">L&rsquo;assistente di questo sito</h3>
            <p className="mt-xs text-sm text-muted">Chatbot su misura</p>
            <p className="mt-sm text-sm text-ink-2">
              Conosce servizi, processo e FAQ dello studio e risponde con il tono
              del brand.
            </p>
            <Magnetic className="mt-lg">
              <ChatLink className="btn btn--quiet" ask="Cosa sai fare?">
                Provalo adesso
              </ChatLink>
            </Magnetic>
          </article>

          <article className="bento__item panel" data-reveal>
            <h3 className="text-title">Crypto Report Bot</h3>
            <p className="mt-xs text-sm text-muted">Bot di analisi</p>
            <p className="mt-sm text-sm text-ink-2">
              Incrocia gruppi Telegram, profili X e canali YouTube con
              l&rsquo;andamento reale dei mercati.
            </p>
            <Magnetic className="mt-lg">
              <a
                href="https://github.com/intheboxstudio/report_crypto_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--quiet"
              >
                Vedi il codice
              </a>
            </Magnetic>
          </article>
        </div>
      </div>
    </section>
  );
}
