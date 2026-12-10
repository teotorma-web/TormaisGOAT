"use client";

import { ChevronDown, Plus } from "lucide-react";
import {
  ActionForm,
  Checkbox,
  FormMessage,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { ImageField } from "@/components/admin/image-field";
import { columnLabels, lookups, type LookupField, type LookupKind } from "@/lib/admin/lookups";
import type { Option } from "@/lib/admin/options";
import { deleteLookup, saveLookup } from "./actions";

type Row = Record<string, unknown> & { id: string; is_demo?: boolean };

function Field({ f, value, seasons }: { f: LookupField; value: unknown; seasons: Option[] }) {
  const common = { name: f.name, label: f.label, hint: f.hint };
  switch (f.type) {
    case "checkbox":
      return <Checkbox {...common} defaultChecked={!!value} className="sm:mt-7" />;
    case "textarea":
      return (
        <TextArea {...common} defaultValue={(value as string) ?? ""} className="sm:col-span-2" />
      );
    case "image":
      return (
        <ImageField
          name={f.name}
          label={f.label}
          hint={f.hint}
          folder={f.folder ?? "povijest"}
          current={(value as string | null) ?? null}
          maxSize={f.folder === "sponzori" ? 800 : 2000}
          requireConsent={f.consent ?? true}
        />
      );
    case "select":
      return (
        <SelectField
          {...common}
          required={f.required}
          options={f.options ?? (f.optionsFrom === "seasons" ? seasons : [])}
          placeholder={f.options ? undefined : "— odaberite —"}
          defaultValue={(value as string) ?? ""}
        />
      );
    default:
      return (
        <TextField
          {...common}
          type={f.type}
          placeholder={f.type === "url" ? "https://" : undefined}
          required={f.required}
          min={f.min}
          max={f.type === "number" ? f.max : undefined}
          maxLength={f.type === "text" ? f.max : undefined}
          defaultValue={value === null || value === undefined ? "" : String(value)}
        />
      );
  }
}

function display(v: unknown) {
  if (typeof v === "boolean") return v ? "Da" : "—";
  if (v === null || v === undefined || v === "") return "—";
  return String(v);
}

export function LookupManager({
  kind,
  rows,
  seasons,
}: {
  kind: LookupKind;
  rows: Row[];
  seasons: Option[];
}) {
  const cfg = lookups[kind];
  const fields = cfg.fields as readonly LookupField[];

  return (
    <div className="flex flex-col gap-4">
      <details className="group rounded-2xl border border-green-700/30 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 font-semibold text-green-800 [&::-webkit-details-marker]:hidden">
          <Plus aria-hidden="true" className="size-4" />
          Dodaj {cfg.singular}
        </summary>
        <ActionForm
          action={saveLookup.bind(null, kind, null)}
          resetOnSuccess
          className="grid gap-4 border-t border-neutral-100 p-5 sm:grid-cols-2"
        >
          {fields.map((f) => (
            <Field key={f.name} f={f} value={undefined} seasons={seasons} />
          ))}
          <FormMessage className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <SubmitButton>Dodaj</SubmitButton>
          </div>
        </ActionForm>
      </details>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-neutral-600">
          Još nema zapisa.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => {
            const title = display(row[cfg.columns[0]]);
            return (
              <li key={row.id}>
                <details className="group rounded-2xl border border-neutral-200 bg-white">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-40 font-semibold">{title}</span>
                    {cfg.columns.slice(1).map((c) => (
                      <span key={c} className="text-sm text-neutral-600">
                        <span className="text-neutral-400">{columnLabels[c] ?? c}:</span>{" "}
                        {display(row[c])}
                      </span>
                    ))}
                    {row.is_demo && (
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
                  <div className="border-t border-neutral-100 p-5">
                    <ActionForm
                      action={saveLookup.bind(null, kind, row.id)}
                      className="grid gap-4 sm:grid-cols-2"
                    >
                      {fields.map((f) => (
                        <Field key={f.name} f={f} value={row[f.name]} seasons={seasons} />
                      ))}
                      <FormMessage className="sm:col-span-2" />
                      <div className="sm:col-span-2">
                        <SubmitButton>Spremi</SubmitButton>
                      </div>
                    </ActionForm>
                    <ActionForm
                      action={deleteLookup.bind(null, kind, row.id)}
                      confirm={`Obrisati „${title}”? Ova radnja se ne može poništiti.`}
                      className="mt-4 flex flex-col items-start gap-3 border-t border-neutral-100 pt-4"
                    >
                      <FormMessage />
                      <SubmitButton variant="danger">Obriši</SubmitButton>
                    </ActionForm>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
