import { cn } from "@/lib/utils/cn";

/** Dekorativne linije košarkaškog terena (polovica terena) za tamne pozadine. */
export function CourtLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none absolute inset-0 size-full text-white/[0.06]", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    >
      <rect x="40" y="40" width="1120" height="720" />
      <line x1="600" y1="40" x2="600" y2="760" />
      <circle cx="600" cy="400" r="90" />
      <rect x="40" y="290" width="230" height="220" />
      <circle cx="270" cy="400" r="90" />
      <path d="M40 120 H130 A330 330 0 0 1 130 680 H40" />
      <rect x="930" y="290" width="230" height="220" />
      <circle cx="930" cy="400" r="90" />
      <path d="M1160 120 H1070 A330 330 0 0 0 1070 680 H1160" />
    </svg>
  );
}
