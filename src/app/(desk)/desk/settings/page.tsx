import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Checkbox, PageIntro, QueryBanner } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { one, type SearchParams } from "@/lib/query";
import { glossaryEnabled } from "@/lib/settings";
import { DISCLAIMER } from "@/lib/site";
import { updateNotices } from "@/server/auth-actions";

export default async function DeskSettingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  const query = await searchParams;
  const enabled = await glossaryEnabled();
  return (
    <div className="grid max-w-2xl gap-4">
      <PageIntro
        eyebrow="Settings"
        title="How this desk behaves"
        lede="Your notices are personal. The glossary flag belongs to the office."
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card">
        <p className="eyebrow">glossaryEnabled</p>
        <p className="mt-2 text-2xl">{enabled ? "On" : "Off"}</p>
        <p className="mt-2 text-sm text-muted">
          {enabled
            ? "EXPLAIN_REPORT will replace known words when you paste."
            : "Pastes are saved, and the worker will refuse to replace words until an editor turns the flag on."}
        </p>
      </div>
      <div className="card">
        <h2 className="mb-3 text-2xl">Notices</h2>
        <ActionForm action={updateNotices} submitLabel="Save notices">
          <Checkbox label="Tell me when a paste is explained" name="digestEnabled" defaultChecked={actor.digestEnabled} />
        </ActionForm>
      </div>
      <p className="disclaimer">{DISCLAIMER}</p>
      <Link href="/limits">Read the limits</Link>
    </div>
  );
}
