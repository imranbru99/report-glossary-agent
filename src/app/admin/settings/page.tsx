import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Field, Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { PROTECTED_SETTINGS } from "@/lib/settings";
import { deleteSetting, saveSetting } from "@/server/admin-actions";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "settings.write")) return <Forbidden permission="settings.write" />;
  const query = await searchParams;
  const settings = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  const protectedKeys = new Set<string>(PROTECTED_SETTINGS);
  return (
    <div className="grid max-w-3xl gap-4">
      <PageIntro
        eyebrow="Office"
        title="Settings"
        lede="glossaryEnabled must be true, 1, or yes before EXPLAIN_REPORT will replace words."
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card">
        <h2 className="mb-3 text-2xl">Save a value</h2>
        <ActionForm action={saveSetting} submitLabel="Save setting">
          <Field label="Key" name="key" required placeholder="glossaryEnabled" />
          <Field label="Value" name="value" required placeholder="true" />
        </ActionForm>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Key</th>
            <th>Value</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {settings.map((setting) => (
            <tr key={setting.id}>
              <td>{setting.key}</td>
              <td>{setting.value}</td>
              <td>
                {protectedKeys.has(setting.key) ? (
                  <span className="text-sm text-muted">Protected</span>
                ) : (
                  <form action={deleteSetting}>
                    <input type="hidden" name="key" value={setting.key} />
                    <ConfirmSubmit label="Delete" message={`Delete ${setting.key}?`} />
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
