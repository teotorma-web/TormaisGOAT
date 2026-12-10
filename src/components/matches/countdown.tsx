"use client";

import { useEffect, useState } from "react";

type Parts = { d: number; h: number; m: number; s: number };

function diff(target: number, now: number): Parts | null {
  const ms = target - now;
  if (ms <= 0) return null;
  const sec = Math.floor(ms / 1000);
  return {
    d: Math.floor(sec / 86400),
    h: Math.floor((sec % 86400) / 3600),
    m: Math.floor((sec % 3600) / 60),
    s: sec % 60,
  };
}

const units = [
  { key: "d", label: "dana" },
  { key: "h", label: "sati" },
  { key: "m", label: "minuta" },
  { key: "s", label: "sekundi" },
] as const;

/**
 * Odbrojavanje do početka utakmice. Trenutno vrijeme čita se tek u pregledniku
 * (useEffect), tako da keširani HTML ostaje isti za sve i nema razlike pri hidrataciji.
 * Brojke se ne čitaju čitačima ekrana svake sekunde; datum i vrijeme su
 * dostupni u tekstu iznad odbrojavanja.
 */
export function Countdown({ startsAt }: { startsAt: string }) {
  const target = Date.parse(startsAt);
  const [parts, setParts] = useState<Parts | null | undefined>(undefined);

  useEffect(() => {
    const tick = () => setParts(diff(target, Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  if (parts === null) {
    return (
      <p className="font-display text-3xl font-extrabold text-yellow-400 uppercase">
        Utakmica je u tijeku ili upravo završila
      </p>
    );
  }

  return (
    <div role="timer" aria-label="Odbrojavanje do početka utakmice" className="flex gap-2 sm:gap-4">
      {units.map(({ key, label }) => (
        <div
          key={key}
          aria-hidden="true"
          className="flex min-w-16 flex-col items-center rounded-xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur sm:min-w-24 sm:px-5 sm:py-4"
        >
          <span className="font-display text-4xl leading-none font-extrabold text-white tabular-nums sm:text-6xl">
            {parts === undefined ? "–" : String(parts[key]).padStart(2, "0")}
          </span>
          <span className="mt-1 text-xs font-semibold tracking-widest text-green-200 uppercase">
            {label}
          </span>
        </div>
      ))}
      {parts && (
        <span className="sr-only">
          Još {parts.d} dana i {parts.h} sati do početka.
        </span>
      )}
    </div>
  );
}
