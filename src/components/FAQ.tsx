import { FAQ_ITEMS } from "@/data/faq";

/**
 * Native <details>, so the answers are there with scripting off and nothing
 * animates its height (the old version tweened `height: auto`). The marker is
 * drawn with a rotating rule, the one thing that moves.
 */
export default function FAQ() {
  return (
    <section id="faq" className="page-body">
      <div className="container">
        <ul className="max-w-[60rem] border-t border-rule">
          {FAQ_ITEMS.map((item) => (
            <li key={item.question} className="border-b border-rule">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-lg py-lg text-title text-ink transition-colors duration-200 hover:text-accent [&::-webkit-details-marker]:hidden">
                  <span className="max-w-[46ch]">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="relative mt-sm h-[2px] w-4 shrink-0 bg-ink-2 before:absolute before:inset-0 before:bg-ink-2 before:transition-transform before:duration-300 before:content-[''] group-open:before:rotate-0 before:rotate-90"
                  />
                </summary>
                <p className="max-w-[62ch] pb-lg text-ink-2">{item.answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
