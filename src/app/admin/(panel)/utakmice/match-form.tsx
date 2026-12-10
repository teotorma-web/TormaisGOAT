"use client";

import { useState } from "react";
import {
  ActionForm,
  Checkbox,
  FieldGroup,
  FormMessage,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import type { Option } from "@/lib/admin/options";
import { deleteMatch, saveMatch } from "./actions";

export type MatchValues = {
  id?: string;
  updated_at?: string;
  team_id?: string;
  opponent_id?: string;
  venue_id?: string | null;
  competition_id?: string | null;
  starts_at?: string; // već u obliku za datetime-local (zagrebačko vrijeme)
  is_home?: boolean;
  status?: string;
  round?: string | null;
  our_score?: number | null;
  opponent_score?: number | null;
  ticket_url?: string | null;
  notes?: string | null;
};

const statusOptions = [
  { value: "scheduled", label: "Najavljena" },
  { value: "live", label: "U tijeku" },
  { value: "finished", label: "Odigrana (upiši rezultat)" },
  { value: "postponed", label: "Odgođena" },
  { value: "cancelled", label: "Otkazana" },
];

export function MatchForm({
  values,
  teams,
  opponents,
  venues,
  competitions,
}: {
  values: MatchValues;
  teams: Option[];
  opponents: Option[];
  venues: Option[];
  competitions: Option[];
}) {
  const [status, setStatus] = useState(values.status ?? "scheduled");
  const showScore = status === "finished" || status === "live";

  return (
    <div className="flex flex-col gap-6">
      <ActionForm
        action={saveMatch.bind(null, values.id ?? null)}
        version={values.updated_at}
        className="flex flex-col gap-6"
      >
        <FieldGroup legend="Utakmica">
          <SelectField
            name="team_id"
            label="Naša momčad"
            required
            options={teams}
            placeholder="— odaberite —"
            defaultValue={values.team_id ?? teams[0]?.value}
          />
          <SelectField
            name="opponent_id"
            label="Protivnik"
            required
            options={opponents}
            placeholder="— odaberite —"
            defaultValue={values.opponent_id ?? ""}
            hint="Novog protivnika dodajte u Šifrarnicima."
          />
          <TextField
            name="starts_at"
            label="Datum i vrijeme početka"
            type="datetime-local"
            required
            defaultValue={values.starts_at ?? ""}
            hint="Po hrvatskom vremenu."
          />
          <Checkbox
            name="is_home"
            label="Domaća utakmica"
            defaultChecked={values.is_home ?? true}
            className="sm:mt-8"
          />
          <SelectField
            name="venue_id"
            label="Dvorana"
            options={venues}
            placeholder="— nije upisano —"
            defaultValue={values.venue_id ?? ""}
          />
          <SelectField
            name="competition_id"
            label="Natjecanje"
            options={competitions}
            placeholder="— nije upisano —"
            defaultValue={values.competition_id ?? ""}
          />
          <TextField
            name="round"
            label="Kolo / faza"
            placeholder="npr. 5. kolo"
            defaultValue={values.round ?? ""}
          />
          <TextField
            name="ticket_url"
            label="Poveznica za ulaznice"
            type="url"
            placeholder="https://"
            defaultValue={values.ticket_url ?? ""}
          />
        </FieldGroup>

        <FieldGroup legend="Status i rezultat">
          <SelectField
            name="status"
            label="Status"
            required
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="sm:col-span-2"
          />
          {showScore && (
            <>
              <TextField
                name="our_score"
                label="KK Koprivnica (koševi)"
                type="number"
                inputMode="numeric"
                min={0}
                max={300}
                required={status === "finished"}
                defaultValue={values.our_score ?? ""}
              />
              <TextField
                name="opponent_score"
                label="Protivnik (koševi)"
                type="number"
                inputMode="numeric"
                min={0}
                max={300}
                required={status === "finished"}
                defaultValue={values.opponent_score ?? ""}
              />
              <p className="text-sm text-neutral-600 sm:col-span-2">
                Pobjede, porazi i koš razlika na stranici računaju se automatski iz rezultata.
              </p>
            </>
          )}
          <TextArea
            name="notes"
            label="Interna bilješka"
            hint="Ne prikazuje se javno."
            defaultValue={values.notes ?? ""}
            className="sm:col-span-2"
          />
        </FieldGroup>

        <FormMessage />
        <div className="flex flex-wrap gap-3">
          <SubmitButton>{values.id ? "Spremi promjene" : "Dodaj utakmicu"}</SubmitButton>
        </div>
      </ActionForm>

      {values.id && (
        <ActionForm
          action={deleteMatch.bind(null, values.id)}
          confirm="Obrisati ovu utakmicu? Ova radnja se ne može poništiti."
          className="flex flex-col items-start gap-3 border-t border-neutral-200 pt-6"
        >
          <FormMessage />
          <SubmitButton variant="danger">Obriši utakmicu</SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}
