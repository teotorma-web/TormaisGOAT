"use client";

import { CheckCircle2, ImagePlus, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { ImageError, processImage } from "@/lib/admin/image-processing";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { registerPhotos } from "./actions";

type Uploaded = { path: string; width: number; height: number };

/**
 * Učitavanje više fotografija odjednom. Svaka se u pregledniku smanji i
 * pretvori u WebP (bez GPS-a i ostalih metapodataka), pa učita u Storage.
 */
export function PhotoUploader({ galleryId }: { galleryId: string }) {
  const id = useId();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [minors, setMinors] = useState(true);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<{ ok: boolean; text: string; errors: string[] } | null>(
    null,
  );

  async function upload(files: File[]) {
    if (!files.length) return;
    setResult(null);
    setProgress({ done: 0, total: files.length });
    const supabase = createBrowserSupabase();
    const bucket = minors ? "private" : "media";
    const folder = minors ? "pending" : "galerije";
    const uploaded: Uploaded[] = [];
    const errors: string[] = [];

    for (const [i, file] of files.entries()) {
      try {
        const { blob, width, height, ext, contentType } = await processImage(file, {
          maxSize: 2400,
        });
        const path = `${folder}/${galleryId}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(bucket)
          .upload(path, blob, { contentType, cacheControl: "300" });
        if (error) throw new ImageError(`${file.name}: učitavanje nije uspjelo.`);
        uploaded.push({ path, width, height });
      } catch (e) {
        errors.push(e instanceof ImageError ? e.message : `${file.name}: obrada nije uspjela.`);
      }
      setProgress({ done: i + 1, total: files.length });
    }

    let text = "Nijedna fotografija nije učitana.";
    let ok = false;
    if (uploaded.length) {
      const state = await registerPhotos(galleryId, minors, uploaded);
      ok = state.ok;
      text = state.message ?? "";
      router.refresh();
    }
    setResult({ ok, text, errors });
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const busy = progress !== null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-green-700/30 bg-white p-5">
      <label className="flex items-start gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={minors}
          disabled={busy}
          onChange={(e) => setMinors(e.target.checked)}
          className="mt-0.5 size-4 accent-green-700"
        />
        <span>
          <strong>Na fotografijama su maloljetnici</strong> (igrači mlađih kategorija, djeca u
          publici). Takve fotografije ostaju skrivene dok urednik ne potvrdi pisanu privolu
          roditelja. Ako niste sigurni, ostavite označeno.
        </span>
      </label>

      <div>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="peer sr-only"
          disabled={busy}
          onChange={(e) => upload([...(e.target.files ?? [])])}
        />
        <label
          htmlFor={id}
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-green-700 px-6 font-display text-sm font-bold tracking-wider text-white uppercase peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange-500 peer-disabled:opacity-60 hover:bg-green-800"
        >
          <ImagePlus aria-hidden="true" className="size-4" />
          {busy ? "Učitavanje…" : "Dodaj fotografije"}
        </label>
        <p className="mt-2 text-xs text-neutral-600">
          JPG, PNG ili WebP, do 100 odjednom. Fotografije se smanjuju na 2400 px i uklanjaju se
          podaci o lokaciji (GPS).
        </p>
      </div>

      <div role="status" aria-live="polite">
        {progress && (
          <div className="flex flex-col gap-1.5">
            <progress
              value={progress.done}
              max={progress.total}
              className="h-2 w-full accent-green-700"
              aria-label="Napredak učitavanja"
            />
            <span className="text-sm text-neutral-700">
              {progress.done} / {progress.total}
            </span>
          </div>
        )}
        {result && (
          <div
            className={`flex flex-col gap-1 rounded-xl px-4 py-3 text-sm ${result.ok ? "bg-green-50 text-green-800" : "bg-orange-100 text-orange-700"}`}
          >
            <p className="flex items-start gap-2 font-medium">
              {result.ok ? (
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              ) : (
                <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              )}
              {result.text}
            </p>
            {result.errors.map((e) => (
              <p key={e} className="text-orange-700">
                {e}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
