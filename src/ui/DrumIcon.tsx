/**
 * A small outline drawing per drum row, for the keys of the OP-XY keyboard (D55). Drawn in the
 * current colour, outlines only.
 */

const PATHS: Record<string, React.ReactNode> = {
  kick: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <circle cx="10" cy="10" r="3" />
    </>
  ),
  rim: (
    <>
      <ellipse cx="10" cy="12" rx="7.5" ry="3" />
      <path d="M4 3 L15 11" />
    </>
  ),
  snare: (
    <>
      <ellipse cx="10" cy="6" rx="7.5" ry="2.5" />
      <path d="M2.5 6 V13 A7.5 2.5 0 0 0 17.5 13 V6" />
      <path d="M5 10 L7.5 13 L10 10 L12.5 13 L15 10" />
    </>
  ),
  clap: (
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M10 2 V5 M10 15 V18 M2 10 H5 M15 10 H18 M4.3 4.3 L6.4 6.4 M13.6 13.6 L15.7 15.7 M15.7 4.3 L13.6 6.4 M6.4 13.6 L4.3 15.7" />
    </>
  ),
  closedHat: (
    <>
      <ellipse cx="10" cy="7" rx="8" ry="2" />
      <ellipse cx="10" cy="9" rx="8" ry="2" />
      <path d="M10 11 V18" />
    </>
  ),
  openHat: (
    <>
      <ellipse cx="10" cy="5" rx="8" ry="2" />
      <ellipse cx="10" cy="11" rx="8" ry="2" />
      <path d="M10 13 V18" />
    </>
  ),
  ride: (
    <>
      <ellipse cx="10" cy="8" rx="9" ry="2.5" />
      <path d="M8 5.8 A2 1.5 0 0 1 12 5.8" />
      <path d="M10 10.5 V18" />
    </>
  ),
  tambourine: (
    <>
      <circle cx="10" cy="10" r="7.5" />
      <circle cx="10" cy="2.5" r="1.5" />
      <circle cx="17.5" cy="10" r="1.5" />
      <circle cx="10" cy="17.5" r="1.5" />
      <circle cx="2.5" cy="10" r="1.5" />
    </>
  ),
  shaker: (
    <>
      <rect x="6.5" y="2" width="7" height="16" rx="3.5" transform="rotate(30 10 10)" />
      <path d="M9 8 h0.01 M11 11 h0.01 M9.5 13 h0.01" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};

export function DrumIcon({ row, label, size = 18 }: { row: string; label: string; size?: number }) {
  return (
    <svg className="drum-icon" width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" role="img" aria-label={label}>
      <title>{label}</title>
      {PATHS[row]}
    </svg>
  );
}
