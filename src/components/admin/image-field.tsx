"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { use, useId, useRef, useState } from "react";
import { ImageError, processImage } from "@/lib/admin/image-processing";
import { cacheSeconds, type MediaFolder } from "@/lib/admin/media-paths";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { mediaUrl } from "@/lib/supabase/env";
import { StateContext } from "./form";

/**
 * Jedna slika (logo, naslovna fotografija, fotografija igrača). Datoteka se
 * obradi u pregledniku i odmah učita u javni bucket; u formu ide samo putanja
 * (skriveno polje), a zapis se mijenja tek kad se forma spremi.
 */
export function ImageField({
  name,
  label,
  folder,
  current,
  hint,
  maxSize = 2000,
  requireConsent = true,
  disabledReason,
}: {
  name: string;
  label: string;
  folder: MediaFolder;
  current: string | null | undefined;
  hint?: string;
  maxSize?: number;
  /** Uz novu sliku traži potvrdu o maloljetnicima / privoli. */
  requireConsent?: boolean;
  /** Ako je zadano, učitavanje je onemogućeno i prikazuje se ovaj razlog. */
  disabledReason?: string;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(current ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const serverError = use(StateContext).fieldErrors?.[name];
  const consentError = use(StateContext).fieldErrors?.[`${name}_privola`];
  const changed = path !== (current ?? "");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const { blob, ext, contentType } = await processImage(file, { maxSize });
      const target = `${folder}/${crypto.randomUUID()}.${ext}`;
      const { error: upError } = await createBrowserSupabase()
        .storage.from("media")
        .upload(target, blob, { contentType, cacheControl: cacheSeconds(folder) });
      if (upError)
        throw new ImageError("Učitavanje nije uspjelo. Provjerite vezu i pokušajte ponovno.");
      setPath(target);
    } catch (e) {
      setError(e instanceof ImageError ? e.message : "Obrada slike nije uspjela.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const preview = mediaUrl(path);
  const message = error ?? serverError;

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <span id={`${id}-label`} className="text-sm font-semibold text-neutral-800">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- pregled u adminu, bez optimizacije
            <img src={preview} alt="" className="size-full object-contain" />
          ) : (
            <ImagePlus aria-hidden="true" className="size-8 text-neutral-400" />
          )}
        </div>
        <div className="flex flex-col items-start gap-2">
          {disabledReason ? (
            <p className="max-w-sm text-sm text-orange-700">{disabledReason}</p>
          ) : (
            <>
              <input
                ref={inputRef}
                id={id}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                aria-labelledby={`${id}-label`}
                aria-describedby={hint ? `${id}-hint` : undefined}
                disabled={busy}
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <label
                htmlFor={id}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-2 border-green-900/20 px-5 text-sm font-semibold text-green-900 hover:border-green-900 has-[+*:focus-visible]:outline-3"
              >
                {busy ? (
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <ImagePlus aria-hidden="true" className="size-4" />
                )}
                {busy ? "Učitavanje…" : path ? "Zamijeni sliku" : "Odaberi sliku"}
              </label>
            </>
          )}
          {path && (
            <button
              type="button"
              onClick={() => setPath("")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-700 hover:underline"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Ukloni sliku
            </button>
          )}
        </div>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-neutral-600">
          {hint}
        </p>
      )}
      {message && (
        <p role="alert" className="text-sm font-medium text-orange-700">
          {message}
        </p>
      )}
      {requireConsent && changed && path && (
        <label className="mt-1 flex items-start gap-2.5 rounded-xl bg-yellow-50 p-3 text-sm text-neutral-800">
          <input
            type="checkbox"
            name={`${name}_privola`}
            className="mt-0.5 size-4 shrink-0 accent-green-700"
            aria-invalid={!!consentError}
          />
          <span>
            Potvrđujem da na slici <strong>nema maloljetnika</strong> ili da za svakog prikazanog
            maloljetnika postoji <strong>pisana privola roditelja/skrbnika</strong>.
            {consentError && (
              <span className="mt-1 block font-medium text-orange-700">{consentError}</span>
            )}
          </span>
        </label>
      )}
      <input type="hidden" name={name} value={path} />
    </div>
  );
}
