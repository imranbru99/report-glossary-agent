import { ActionForm } from "@/components/action-form";
import { Checkbox, Field, PageIntro, QueryBanner, SelectField, TextArea } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { one, type SearchParams } from "@/lib/query";
import { TIMEZONES } from "@/lib/site";
import { updatePassword, updateProfile } from "@/server/auth-actions";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  const query = await searchParams;
  return (
    <div className="grid max-w-2xl gap-6">
      <PageIntro eyebrow="Profile" title={actor.name} lede={`${actor.email} · ${actor.roleName}`} />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card">
        <h2 className="mb-3 text-2xl">Name and desk</h2>
        <ActionForm action={updateProfile} submitLabel="Save profile">
          <Field label="Name" name="name" defaultValue={actor.name} required />
          <TextArea label="Bio" name="bio" defaultValue={actor.bio} rows={3} />
          <SelectField
            label="Timezone"
            name="timezone"
            defaultValue={actor.timezone}
            options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))}
          />
          <Checkbox label="Send a notice when a paste is explained" name="digestEnabled" defaultChecked={actor.digestEnabled} />
        </ActionForm>
      </div>
      <div className="card">
        <h2 className="mb-3 text-2xl">Password</h2>
        <ActionForm action={updatePassword} submitLabel="Update password">
          <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
          <Field label="New password" name="next" type="password" required autoComplete="new-password" />
        </ActionForm>
      </div>
    </div>
  );
}
