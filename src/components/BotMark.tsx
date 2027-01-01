/**
 * The assistant's face.
 *
 * Drawn here rather than taken from the icon set because it has to be alive:
 * it blinks, its aerial keeps a light on, and it looks up when the cursor
 * comes near. The strokes match the rest of the site's icons — 24 units,
 * 2 wide, `currentColor` — so it still belongs to them. Everything moves in
 * CSS; under reduced motion it is simply a robot, holding still.
 */
export default function BotMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`bot ${className}`}
    >
      <g className="bot__head">
        <path d="M12 5.2V3.4" />
        <rect x="4" y="5.2" width="16" height="13" rx="3.2" />
        <path d="M2 11.4v3.2M22 11.4v3.2" />
        <g className="bot__eyes">
          <path d="M9.2 11.4v1.9" />
          <path d="M14.8 11.4v1.9" />
        </g>
        <path className="bot__mouth" d="M9.6 15.6h4.8" />
      </g>
      <circle className="bot__lamp" cx="12" cy="2.6" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
