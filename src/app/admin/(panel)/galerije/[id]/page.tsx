import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { signedUrls } from "@/lib/admin/media";
import { isPendingPath } from "@/lib/admin/media-paths";
import { teamOptions } from "@/lib/admin/options";
import { can, EDITORS, requirePageRole, STAFF } from "@/lib/auth";
import { plural } from "@/lib/data/format";
import { mediaUrl } from "@/lib/supabase/env";
import { GalleryForm } from "../gallery-form";
import { PhotoGrid } from "../photo-grid";
import { PhotoUploader } from "../photo-uploader";

export const metadata: Metadata = { title: "Uredi galeriju" };

export default async function Page({ params, searchParams }: PageProps<"/admin/galerije/[id]">) {
  const { user, supabase } = await requirePageRole(STAFF);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: gallery } = await supabase
    .from("galleries")
    .select(
      "id, title, slug, description, event_date, team_id, status, cover_photo_id, is_demo, updated_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (!gallery) notFound();

  const [teams, { data: photos }] = await Promise.all([
    teamOptions(supabase),
    supabase
      .from("photos")
      .select(
        "id, storage_path, alt, caption, contains_minors, consent_confirmed, consent_confirmed_at, updated_at",
      )
      .eq("gallery_id", id)
      .order("sort_order"),
  ]);

  const list = photos ?? [];
  const signed = await signedUrls(supabase, list.map((p) => p.storage_path).filter(isPendingPath));
  const rows = list.map((p) => ({
    id: p.id,
    url: isPendingPath(p.storage_path)
      ? (signed.get(p.storage_path) ?? null)
      : mediaUrl(p.storage_path),
    alt: p.alt,
    caption: p.caption,
    contains_minors: p.contains_minors,
    consent_confirmed: p.consent_confirmed,
    consent_confirmed_at: p.consent_confirmed_at,
    is_cover: p.id === gallery.cover_photo_id,
    updated_at: p.updated_at,
  }));
  const waiting = rows.filter((r) => r.contains_minors && !r.consent_confirmed).length;
  const canEdit = can(user, EDITORS);

  return (
    <>
      <PageHeader
        title={gallery.title}
        back={{ href: "/admin/galerije", label: "Galerije" }}
        actions={gallery.is_demo && <Pill tone="yellow">DEMO zapis</Pill>}
      />
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Galerija je napravljena. Sada dodajte fotografije.
        </p>
      )}
      <div className="flex flex-col gap-10">
        <GalleryForm values={gallery} teams={teams} canPublish={canEdit} />

        <Panel aria-labelledby="fotografije">
          <h2
            id="fotografije"
            className="mb-1 font-display text-2xl font-bold text-green-900 uppercase"
          >
            Fotografije ({rows.length})
          </h2>
          {waiting > 0 && (
            <p className="mb-4 text-sm text-orange-700">
              {waiting}{" "}
              {plural(waiting, "fotografija čeka", "fotografije čekaju", "fotografija čeka")}{" "}
              potvrdu privole i {waiting === 1 ? "nije javno vidljiva" : "nisu javno vidljive"}.{" "}
              {canEdit
                ? "Potvrdite privolu tek kad imate pisanu privolu za svakog prikazanog maloljetnika."
                : "Privolu potvrđuje urednik."}
            </p>
          )}
          <div className="mt-4 flex flex-col gap-6">
            <PhotoUploader galleryId={gallery.id} />
            <PhotoGrid galleryId={gallery.id} photos={rows} canConfirm={canEdit} />
          </div>
        </Panel>
      </div>
    </>
  );
}
