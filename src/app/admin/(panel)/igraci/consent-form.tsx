"use client";

import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { use, useId, useRef, useState } from "react";
import {
  ActionForm,
  FieldGroup,
  FormMessage,
  SelectField,
  StateContext,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { ImageField } from "@/components/admin/image-field";
import { ImageError, processImage } from "@/lib/admin/image-processing";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { savePlayerConsent } from "./actions";

export type ConsentValues = {
  id: string;
  updated_at: string;
  is_minor: boolean;
  photo_path: string | null;
  photo_consent: string;
  consent_given_by: string | null;
  consent_date: string | null;
  consent_scope: string | null;
  consent_document_path: string | null;
  /** Kratkotrajna poveznica na postojeći dokument (privatni bucket). */
  document_url: string | null;
};

const consentOptions = [
  { value: "none", label: "Nema privole" },
  { value: "pending", label: "Zatražena, čeka odgovor" },
  { value: "granted", label: "Dana (pisana privola)" },
  { value: "revoked", label: "Povučena" },
];

/** Skenirana privola: PDF ide kakav jest, slika se obradi (bez metapodataka). */
function ConsentDocField({
  playerId,
  current,
  currentUrl,
}: {
  playerId: string;
  current: string | null;
  currentUrl: string | null;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(current ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serverError = use(StateContext).fieldErrors?.consent_document_path;

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      let body: Blob = file;
      let ext = "pdf";
      let contentType = "application/pdf";
      if (file.type === "application/pdf") {
        if (file.size > 20 * 1024 * 1024) throw new ImageError("PDF je veći od 20 MB.");
      } else {
        const img = await processImage(file, { maxSize: 2400, quality: 0.9 });
        body = img.blob;
        ext = img.ext;
        contentType = img.contentType;
      }
      const target = `privole/${playerId}/${crypto.randomUUID()}.${ext}`;
      const { error: upError } = await createBrowserSupabase()
        .storage.from("private")
        .upload(target, body, { contentType });
      if (upError) throw new ImageError("Učitavanje nije uspjelo.");
      setPath(target);
    } catch (e) {
      setError(e instanceof ImageError ? e.message : "Učitavanje nije uspjelo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const message = error ?? serverError;
  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <span id={`${id}-label`} className="text-sm font-semibold text-neutral-800">
        Dokument privole
      </span>
      <div className="flex flex-wrap items-center gap-3">
        {path ? (
          path === current && currentUrl ? (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 underline-offset-4 hover:underline"
            >
              <FileText aria-hidden="true" className="size-4" />
              Otvori dokument<span className="sr-only"> (novi prozor)</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-neutral-700">
              <FileText aria-hidden="true" className="size-4" />
              Novi dokument učitan – spremite promjene.
            </span>
          )
        ) : (
          <span className="text-sm text-neutral-600">Nije učitan.</span>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="peer sr-only"
          aria-labelledby={`${id}-label`}
          disabled={busy}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <label
          htmlFor={id}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 border-green-900/20 px-4 text-sm font-semibold text-green-900 peer-focus-visible:outline-3 peer-focus-visible:outline-orange-500 hover:border-green-900"
        >
          {busy ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Upload aria-hidden="true" className="size-4" />
          )}
          {path ? "Zamijeni" : "Učitaj PDF ili sliku"}
        </label>
        {path && (
          <button
            type="button"
            onClick={() => setPath("")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-700 hover:underline"
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Ukloni
          </button>
        )}
      </div>
      <p className="text-xs text-neutral-600">
        Čuva se u zaštićenoj pohrani; vide ga samo urednici i administratori. Nikad nije javan.
      </p>
      {message && (
        <p role="alert" className="text-sm font-medium text-orange-700">
          {message}
        </p>
      )}
      <input type="hidden" name="consent_document_path" value={path} />
    </div>
  );
}

export function ConsentForm({ values }: { values: ConsentValues }) {
  const [status, setStatus] = useState(values.photo_consent);
  const photoBlocked = values.is_minor && status !== "granted";

  return (
    <ActionForm
      action={savePlayerConsent.bind(null, values.id)}
      version={values.updated_at}
      className="flex flex-col gap-6"
    >
      <FieldGroup legend={values.is_minor ? "Privola roditelja / skrbnika" : "Privola igrača"}>
        <SelectField
          name="photo_consent"
          label="Privola za fotografije"
          options={consentOptions}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
        <TextField
          name="consent_date"
          label="Datum privole"
          type="date"
          defaultValue={values.consent_date ?? ""}
        />
        <TextField
          name="consent_given_by"
          label={values.is_minor ? "Privolu dao (roditelj/skrbnik)" : "Privolu dao"}
          defaultValue={values.consent_given_by ?? ""}
        />
        <TextArea
          name="consent_scope"
          label="Opseg privole"
          rows={2}
          placeholder="npr. web stranica kluba i društvene mreže, sezona 2026/27"
          defaultValue={values.consent_scope ?? ""}
        />
        <ConsentDocField
          playerId={values.id}
          current={values.consent_document_path}
          currentUrl={values.document_url}
        />
        <ImageField
          name="photo_path"
          label="Fotografija igrača"
          folder="igraci"
          current={values.photo_path}
          maxSize={1200}
          requireConsent={false}
          hint="Portret, najbolje uspravan (3:4). Prikazuje se na popisu momčadi i profilu."
          disabledReason={
            photoBlocked
              ? "Fotografija maloljetnog igrača može se dodati tek kad je privola označena kao „Dana”."
              : undefined
          }
        />
        {photoBlocked && values.photo_path && (
          <p className="text-sm font-medium text-orange-700 sm:col-span-2">
            Spremanjem će se postojeća fotografija obrisati jer nema dane privole.
          </p>
        )}
      </FieldGroup>
      <FormMessage />
      <div>
        <SubmitButton>Spremi privolu i fotografiju</SubmitButton>
      </div>
    </ActionForm>
  );
}
