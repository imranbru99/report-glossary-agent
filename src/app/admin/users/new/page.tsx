import { ActionForm } from "@/components/action-form";
import { Checkbox, Field, Forbidden, PageIntro, SelectField, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { TIMEZONES } from "@/lib/site";
import { createUser } from "@/server/admin-actions";

export default async function NewUserPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "users.write")) return <Forbidden permission="users.write" />;
  const canRoles = hasPermission(actor, "roles.write");
  const roles = canRoles ? await prisma.role.findMany({ orderBy: { name: "asc" } }) : [];
  const reader = roles.find((role) => role.name === "USER");
  return (
    <div className="max-w-2xl">
      <PageIntro eyebrow="Office" title="New account" lede={canRoles ? "Choose a role." : "Staff-created accounts stay on the reader role."} />
      <div className="card">
        <ActionForm action={createUser} submitLabel="Create account">
          <Field label="Name" name="name" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="Password" name="password" type="password" required hint="At least 8 characters." />
          <TextArea label="Bio" name="bio" rows={3} />
          <SelectField
            label="Timezone"
            name="timezone"
            defaultValue="America/Chicago"
            options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))}
          />
          <Checkbox label="Desk notices" name="digestEnabled" defaultChecked />
          {canRoles ? (
            <SelectField
              label="Role"
              name="roleId"
              defaultValue={reader?.id ?? roles[0]?.id ?? ""}
              options={roles.map((role) => ({ value: role.id, label: role.name }))}
            />
          ) : (
            <p className="text-sm">Role will be USER. Changing roles needs roles.write.</p>
          )}
        </ActionForm>
      </div>
    </div>
  );
}
