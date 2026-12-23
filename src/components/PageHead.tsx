import type { ReactNode } from "react";

/**
 * Every page below the home page opens the same way: the title on plain paper,
 * left where reading starts, one sentence under it, a hairline closing it off.
 * The home page keeps the Corridor hero to itself.
 */
export default function PageHead({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-head border-b border-rule pb-[var(--space-xl)] pt-[calc(var(--banner-height,72px)+var(--space-3xl))]">
      <div className="container">
        <h1 className="max-w-[16ch]">{title}</h1>
        {lead && <p className="lead mt-lg max-w-[58ch] text-ink-2">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
