import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field, Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { createMedia, deleteMedia } from "@/server/admin-actions";

export default async function MediaPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "media.write")) return <Forbidden permission="media.write" />;
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-6">
      <PageIntro
        eyebrow="Site"
        title="Media"
        lede="Site artwork only. Report images, scans, and DICOM files are not accepted."
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card max-w-2xl">
        <ActionForm action={createMedia} submitLabel="Save record">
          <Field label="Filename" name="filename" required />
          <Field label="MIME type" name="mimeType" required placeholder="image/svg+xml" />
          <Field label="Path" name="url" required placeholder="/media/film-edge.svg" />
          <Field label="Alt text" name="alt" />
        </ActionForm>
      </div>
      <ul className="grid gap-3">
        {assets.map((asset) => (
          <li key={asset.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{asset.filename}</p>
              <p className="text-sm text-muted">
                {asset.mimeType} · {asset.url}
              </p>
              <p className="text-sm">{asset.alt}</p>
            </div>
            <form action={deleteMedia}>
              <input type="hidden" name="id" value={asset.id} />
              <ConfirmSubmit label="Delete" message="Delete this media record?" />
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
