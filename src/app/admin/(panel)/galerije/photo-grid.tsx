"use client";

import {
  ActionForm,
  Checkbox,
  FormMessage,
  SubmitButton,
  TextField,
} from "@/components/admin/form";
import { deletePhoto, setCover, setPhotoConsent, updatePhoto } from "./actions";

export type PhotoRow = {
  id: string;
  url: string | null;
  alt: string | null;
  caption: string | null;
  contains_minors: boolean;
  consent_confirmed: boolean;
  consent_confirmed_at: string | null;
  is_cover: boolean;
  updated_at: string;
};

function Status({ p }: { p: PhotoRow }) {
  if (!p.contains_minors) {
    return (
      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
        Bez maloljetnika
      </span>
    );
  }
  return p.consent_confirmed ? (
    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
      Privola potvrđena
    </span>
  ) : (
    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
      Čeka privolu – skriveno
    </span>
  );
}

export function PhotoGrid({
  galleryId,
  photos,
  canConfirm,
}: {
  galleryId: string;
  photos: PhotoRow[];
  canConfirm: boolean;
}) {
  if (!photos.length) {
    return (
      <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-neutral-600">
        U galeriji još nema fotografija.
      </p>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {photos.map((p, i) => (
        <li
          key={p.id}
          className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white"
        >
          <div className="relative aspect-[4/3] bg-neutral-100">
            {p.url && (
              // eslint-disable-next-line @next/next/no-img-element -- pregled u adminu (i privatne, potpisane poveznice)
              <img
                src={p.url}
                alt={p.alt ?? `Fotografija ${i + 1}`}
                loading="lazy"
                className="size-full object-cover"
              />
            )}
            {p.is_cover && (
              <span className="absolute top-2 left-2 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-green-950">
                Naslovna
              </span>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <Status p={p} />
            <ActionForm
              action={updatePhoto.bind(null, p.id)}
              version={p.updated_at}
              className="flex flex-col gap-3"
            >
              <TextField
                name="alt"
                label="Opis za slabovidne (alt)"
                defaultValue={p.alt ?? ""}
                hint="Što je na fotografiji, npr. „Igrač šutira na koš”. Bez imena maloljetnika."
              />
              <TextField name="caption" label="Potpis" defaultValue={p.caption ?? ""} />
              <Checkbox
                name="contains_minors"
                label="Na fotografiji su maloljetnici"
                defaultChecked={p.contains_minors}
              />
              <FormMessage />
              <SubmitButton variant="secondary">Spremi</SubmitButton>
            </ActionForm>

            <div className="mt-auto flex flex-wrap gap-2 border-t border-neutral-100 pt-3">
              {canConfirm && p.contains_minors && (
                <ActionForm
                  action={setPhotoConsent.bind(null, p.id, !p.consent_confirmed)}
                  confirm={
                    p.consent_confirmed
                      ? "Povući privolu? Fotografija više neće biti javna."
                      : "Potvrđujete da za SVAKOG maloljetnika na ovoj fotografiji postoji pisana privola roditelja/skrbnika za objavu na webu?"
                  }
                  className="basis-full"
                >
                  <SubmitButton
                    variant={p.consent_confirmed ? "danger" : "primary"}
                    className="w-full"
                  >
                    {p.consent_confirmed ? "Povuci privolu" : "Potvrdi privolu"}
                  </SubmitButton>
                  <FormMessage className="mt-2" />
                </ActionForm>
              )}
              {!p.is_cover && (
                <ActionForm action={setCover.bind(null, galleryId, p.id)}>
                  <SubmitButton variant="secondary">Naslovna</SubmitButton>
                  <FormMessage />
                </ActionForm>
              )}
              <ActionForm action={deletePhoto.bind(null, p.id)} confirm="Obrisati fotografiju?">
                <SubmitButton variant="danger">Obriši</SubmitButton>
                <FormMessage />
              </ActionForm>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
