import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Checkbox, Field, Forbidden, PageIntro, QueryBanner, SelectField, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { TIMEZONES } from "@/lib/site";
import { deleteUser, updateUser } from "@/server/admin-actions";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  if (!hasPermission(actor, "users.read")) return <Forbidden permission="users.read" />;
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const canWrite = hasPermission(actor, "users.write");
  const canRoles = hasPermission(actor, "roles.write");
  const canDelete = hasPermission(actor, "users.delete") && user.id !== actor.id;
  const roles = canRoles ? await prisma.role.findMany({ orderBy: { name: "asc" } }) : [];

  return (
    <div className="grid max-w-2xl gap-4">
      <PageIntro eyebrow="Office" title={user.name} lede={`${user.email} · ${user.role.name}`} />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      {!canRoles ? (
        <p className="banner">Staff cannot change roles or delete users. You can still edit the name, email, and password.</p>
      ) : null}
      {canWrite ? (
        <div className="card">
          <ActionForm action={updateUser} submitLabel="Save account">
            <input type="hidden" name="id" value={user.id} />
            <Field label="Name" name="name" defaultValue={user.name} required />
            <Field label="Email" name="email" type="email" defaultValue={user.email} required />
            <Field label="New password" name="password" type="password" hint="Leave blank to keep the current password." />
            <TextArea label="Bio" name="bio" defaultValue={user.bio} rows={3} />
            <SelectField
              label="Timezone"
              name="timezone"
              defaultValue={user.timezone}
              options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))}
            />
            <Checkbox label="Desk notices" name="digestEnabled" defaultChecked={user.digestEnabled} />
            {canRoles ? (
              <SelectField
                label="Role"
                name="roleId"
                defaultValue={user.roleId}
                options={roles.map((role) => ({ value: role.id, label: role.name }))}
              />
            ) : (
              <p className="text-sm">Role stays {user.role.name}.</p>
            )}
          </ActionForm>
        </div>
      ) : null}
      {canDelete ? (
        <form action={deleteUser}>
          <input type="hidden" name="id" value={user.id} />
          <ConfirmSubmit
            label="Delete user"
            message="Delete this account? Their pastes stay, without a name."
            className="btn btn-danger"
          />
        </form>
      ) : null}
    </div>
  );
}
