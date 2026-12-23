import type { ServiceStage } from "@/data/services";

/**
 * The three stages a service moves through, as an ordered list of facts.
 *
 * It used to be three icon tiles with a glowing dot animating its `left`
 * between them: three equal icon columns (3), a coloured glow (29) and a
 * layout property under animation (10a). The sequence is the content, so it is
 * a real `<ol>` now, and the hairline between stages carries the movement.
 */
export default function ServiceHeroVisual({
  stages,
}: {
  stages: [ServiceStage, ServiceStage, ServiceStage];
}) {
  return (
    <ol className="grid gap-x-[var(--gap-columns)] gap-y-lg border-t border-rule sm:grid-cols-3">
      {stages.map((stage, i) => (
        <li key={stage.label} className="pt-lg sm:border-r sm:border-rule sm:pr-md sm:last:border-r-0">
          <span className="num block text-sm text-muted">
            {String(i + 1).padStart(2, "0")}
          </span>
          <p className="mt-xs max-w-[22ch] font-display text-title leading-[1.2] tracking-[-0.032em] text-ink">
            {stage.label}
          </p>
        </li>
      ))}
    </ol>
  );
}
