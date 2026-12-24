"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * The studio's own clock.
 *
 * "A ufficio chiuso" is the claim the whole page makes, so the page shows it
 * happening: the real time in Reggio Emilia, whether that is inside office
 * hours, and when the blog agent next wakes up — derived from the cron that
 * actually runs it (06:30 UTC on Monday, Wednesday and Friday), not from a
 * sentence someone typed. Nothing here is a figure: it is a clock.
 *
 * It renders empty on the server and fills in after mount, so the markup the
 * server sends never disagrees with the browser's clock.
 */

const ROME = "Europe/Rome";
const RUN_DAYS = [1, 3, 5]; // Monday, Wednesday, Friday, as in vercel.json
const RUN_UTC_HOUR = 6;
const RUN_UTC_MIN = 30;

function fmt(date: Date, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("it-IT", { timeZone: ROME, ...opts }).format(date);
}

/** the next time the cron fires, read off the same schedule the cron uses */
function nextRun(from: Date): Date {
  for (let i = 0; i < 9; i += 1) {
    const d = new Date(
      Date.UTC(
        from.getUTCFullYear(),
        from.getUTCMonth(),
        from.getUTCDate() + i,
        RUN_UTC_HOUR,
        RUN_UTC_MIN,
        0
      )
    );
    if (RUN_DAYS.includes(d.getUTCDay()) && d.getTime() > from.getTime()) return d;
  }
  return from;
}

/** office hours in Rome: Monday to Friday, 9 to 18 */
function duringOfficeHours(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ROME,
    weekday: "short",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const day = parts.find((p) => p.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const weekday = !["Sat", "Sun"].includes(day);
  return weekday && hour >= 9 && hour < 18;
}

export default function OpenSign() {
  /* the clock is external state, so it is read as external state: the server
     snapshot is 0 and renders the empty rail, and the browser takes over on
     the first tick after hydration */
  const subscribe = useCallback((onTick: () => void) => {
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => 0
  );

  if (!seconds) return <div className="sign" />;
  const now = new Date(seconds * 1000);

  const open = duringOfficeHours(now);
  const run = nextRun(now);

  return (
    <div className="sign">
      <div className="sign__cell">
        <span className="sign__label">Adesso a Reggio Emilia</span>
        <time
          className="sign__value num"
          dateTime={now.toISOString()}
          suppressHydrationWarning
        >
          {fmt(now, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </time>
        <span className="sign__note">
          {open ? "in orario d’ufficio (9–18)" : "fuori orario d’ufficio (9–18)"}
        </span>
      </div>

      <div className="sign__cell">
        <span className="sign__label">Prossimo articolo</span>
        <time className="sign__value" dateTime={run.toISOString()} suppressHydrationWarning>
          {fmt(run, { weekday: "long" })}
          {" alle "}
          {fmt(run, { hour: "2-digit", minute: "2-digit" })}
        </time>
        <span className="sign__note">lunedì, mercoledì e venerdì</span>
      </div>

      <div className="sign__cell">
        <span className="sign__label">La chat di questo sito</span>
        <span className="sign__value">risponde adesso</span>
        <span className="sign__note">anche mentre l’ufficio è chiuso</span>
      </div>
    </div>
  );
}
