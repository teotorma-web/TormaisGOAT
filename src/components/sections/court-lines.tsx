import { cn } from "@/lib/utils/cn";

/**
 * Dekorativne linije košarkaškog terena za tamne pozadine. S "animated" se
 * linije iscrtaju pri učitavanju (pathLength=1 omogućuje isti ritam svim oblicima).
 */
export function CourtLines({
  className,
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-white/[0.06]",
        animated && "court-draw",
        className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    >
      <rect pathLength="1" x="40" y="40" width="1120" height="720" />
      <line pathLength="1" x1="600" y1="40" x2="600" y2="760" />
      <circle pathLength="1" cx="600" cy="400" r="90" />
      <rect pathLength="1" x="40" y="290" width="230" height="220" />
      <circle pathLength="1" cx="270" cy="400" r="90" />
      <path pathLength="1" d="M40 120 H130 A330 330 0 0 1 130 680 H40" />
      <rect pathLength="1" x="930" y="290" width="230" height="220" />
      <circle pathLength="1" cx="930" cy="400" r="90" />
      <path pathLength="1" d="M1160 120 H1070 A330 330 0 0 0 1070 680 H1160" />
    </svg>
  );
}
