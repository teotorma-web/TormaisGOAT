import { CountUp } from "@/components/motion/count-up";
import type { TeamRecord } from "@/lib/data/teams";
import { cn } from "@/lib/utils/cn";

/** Omjer pobjeda i poraza – izračunava baza iz unesenih rezultata, ne upisuje se ručno. */
export function RecordStats({
  record,
  tone = "light",
}: {
  record: TeamRecord | null;
  tone?: "light" | "dark";
}) {
  const played = record?.played ?? 0;
  const wins = record?.wins ?? 0;
  const losses = record?.losses ?? 0;
  const diff = record?.point_diff ?? 0;
  const pct = played ? Math.round((wins / played) * 100) : 0;
  const dark = tone === "dark";

  const stats = [
    { label: "Utakmica", value: played },
    { label: "Pobjeda", value: wins, accent: true },
    { label: "Poraza", value: losses },
    { label: "Koš razlika", value: diff, prefix: diff > 0 ? "+" : "" },
  ];

  return (
    <div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={cn(
              "rounded-2xl p-5",
              dark
                ? "border border-white/10 bg-white/5"
                : "border border-neutral-100 bg-white shadow-sm",
            )}
          >
            <dt
              className={cn(
                "text-xs font-semibold tracking-widest uppercase",
                dark ? "text-green-200" : "text-neutral-600",
              )}
            >
              {s.label}
            </dt>
            <dd
              className={cn(
                "mt-1 font-display text-5xl font-extrabold tabular-nums",
                s.accent
                  ? dark
                    ? "text-yellow-400"
                    : "text-green-700"
                  : dark
                    ? "text-white"
                    : "text-green-950",
              )}
            >
              <CountUp value={s.value} prefix={s.prefix} />
            </dd>
          </div>
        ))}
      </dl>
      {played > 0 && (
        <div className="mt-4">
          <div
            role="img"
            aria-label={`Postotak pobjeda: ${pct} %`}
            className={cn(
              "h-2 overflow-hidden rounded-full",
              dark ? "bg-white/10" : "bg-neutral-100",
            )}
          >
            <div
              className="grow-in-view h-full rounded-full bg-orange-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className={cn("mt-2 text-sm", dark ? "text-green-100" : "text-neutral-600")}>
            {pct} % pobjeda · doma {record?.home_wins ?? 0}, u gostima {record?.away_wins ?? 0}{" "}
            pobjeda
          </p>
        </div>
      )}
    </div>
  );
}
