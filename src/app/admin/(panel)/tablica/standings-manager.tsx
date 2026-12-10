"use client";

import { ChevronDown, Plus } from "lucide-react";
import {
  ActionForm,
  Checkbox,
  FormMessage,
  SubmitButton,
  TextField,
} from "@/components/admin/form";
import { deleteStanding, saveStanding } from "./actions";

export type StandingRow = {
  id: string;
  position: number;
  team_name: string;
  played: number;
  wins: number;
  losses: number;
  points_for: number;
  points_against: number;
  league_points: number;
  is_our_team: boolean;
  is_demo: boolean;
};

function Fields({ row }: { row?: Partial<StandingRow> }) {
  const num = (name: keyof StandingRow, label: string, max: number) => (
    <TextField
      name={name}
      label={label}
      type="number"
      inputMode="numeric"
      min={0}
      max={max}
      required
      defaultValue={(row?.[name] as number | undefined) ?? (name === "position" ? "" : 0)}
    />
  );
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[6rem_1fr]">
        {num("position", "Mjesto", 99)}
        <TextField name="team_name" label="Momčad" required defaultValue={row?.team_name ?? ""} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
        {num("played", "Utakmica", 200)}
        {num("wins", "Pobjeda", 200)}
        {num("losses", "Poraza", 200)}
        {num("points_for", "Koševi dani", 99999)}
        {num("points_against", "Koševi primljeni", 99999)}
        {num("league_points", "Bodovi", 999)}
      </div>
      <Checkbox
        name="is_our_team"
        label="Ovo je KK Koprivnica (istaknuto u tablici)"
        defaultChecked={row?.is_our_team ?? false}
      />
    </>
  );
}

export function StandingsManager({
  competitionId,
  rows,
}: {
  competitionId: string;
  rows: StandingRow[];
}) {
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r) => (
        <details key={r.id} className="group rounded-xl border border-neutral-200 bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-2.5 tabular-nums [&::-webkit-details-marker]:hidden">
            <span className="w-6 text-right font-display text-lg font-bold">{r.position}.</span>
            <span className={r.is_our_team ? "font-bold text-green-800" : "font-semibold"}>
              {r.team_name}
            </span>
            <span className="text-sm text-neutral-600">
              {r.played} ut. · {r.wins}-{r.losses} · {r.points_for}:{r.points_against} ·{" "}
              {r.league_points} b.
            </span>
            {r.is_demo && (
              <span className="rounded-full border border-green-950 bg-yellow-400 px-2 text-xs font-semibold">
                DEMO
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-green-700">
              Uredi
              <ChevronDown
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </span>
          </summary>
          <div className="border-t border-neutral-100 p-4">
            <ActionForm
              action={saveStanding.bind(null, competitionId, r.id)}
              className="flex flex-col gap-4"
            >
              <Fields row={r} />
              <FormMessage />
              <div>
                <SubmitButton>Spremi</SubmitButton>
              </div>
            </ActionForm>
            <ActionForm
              action={deleteStanding.bind(null, r.id)}
              confirm={`Ukloniti ${r.team_name} iz tablice?`}
              className="mt-4 flex flex-col items-start gap-3 border-t border-neutral-100 pt-4"
            >
              <FormMessage />
              <SubmitButton variant="danger">Ukloni iz tablice</SubmitButton>
            </ActionForm>
          </div>
        </details>
      ))}

      <details className="rounded-xl border border-green-700/30 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-semibold text-green-800 [&::-webkit-details-marker]:hidden">
          <Plus aria-hidden="true" className="size-4" />
          Dodaj momčad u tablicu
        </summary>
        <ActionForm
          action={saveStanding.bind(null, competitionId, null)}
          resetOnSuccess
          className="flex flex-col gap-4 border-t border-neutral-100 p-4"
        >
          <Fields />
          <FormMessage />
          <div>
            <SubmitButton>Dodaj</SubmitButton>
          </div>
        </ActionForm>
      </details>
    </div>
  );
}
