type MarkProps = { className?: string | undefined };

/** Compact gateway monogram used by the Najeeb Digital Hub family lockup. */
export function NdhGatewayMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <path
        d="M5.5 27V13.5L16 5l10.5 8.5V27"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M11 27V17.5a5 5 0 0 1 10 0V27M8.5 27h15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M16 9.5v2.25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Signal dish glyph for the attached sector badge; intentionally not a radar-ring mark. */
export function SectorSignalMark({ className }: MarkProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path
        d="M4 11.5a8 8 0 0 1 11.3 0M6.8 14.2a4 4 0 0 1 5.7 0M9.65 17h.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d="m10 9.5-1.25 4.1 3.3-1.45L10 9.5Z" fill="currentColor" />
      <circle cx="10" cy="15.9" r=".8" fill="currentColor" />
    </svg>
  );
}

// Keep the established export for existing NDH Radar surfaces, now using the family gateway mark.
export function RadarMark({ className }: MarkProps) {
  return <NdhGatewayMark className={className} />;
}

export function LiveDot() {
  return (
    <span className="relative inline-flex size-2 shrink-0" aria-hidden="true">
      <span className="absolute inline-flex size-full rounded-full bg-success opacity-70 motion-safe:animate-ping" />
      <span className="relative inline-flex size-2 rounded-full bg-success" />
    </span>
  );
}
