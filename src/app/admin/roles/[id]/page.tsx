import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { PermissionFields } from "@/components/permission-fields";
import { Field, Forbidden, PageIntro, QueryBanner, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { isSystemRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { deleteRole, updateRole } from "@/server/admin-actions";

export default async function EditRolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  if (!hasPermission(actor, "roles.read")) return <Forbidden permission="roles.read" />;
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } }, _count: { select: { users: true } } },
  });
  if (!role) notFound();
  const canWrite = hasPermission(actor, "roles.write");
  const selected = new Set(role.permissions.map((row) => row.permission.key));
  return (
    <div className="grid max-w-2xl gap-4">
      <PageIntro eyebrow="Role" title={role.name} lede={`${role._count.users} people. ${role.description}`} />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      {!canWrite ? <p className="banner">Staff can read this role and cannot change it.</p> : null}
      {canWrite ? (
        <div className="card">
          <ActionForm action={updateRole} submitLabel="Save role">
            <input type="hidden" name="id" value={role.id} />
            <Field label="Name" name="name" defaultValue={role.name} required hint={isSystemRole(role.name) ? "System role names stay fixed." : undefined} />
            <TextArea label="Description" name="description" defaultValue={role.description} rows={3} />
            <PermissionFields selected={selected} />
          </ActionForm>
        </div>
      ) : (
        <ul className="card grid gap-1 text-sm">
          {[...selected].sort().map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      )}
      {canWrite && !isSystemRole(role.name) ? (
        <form action={deleteRole}>
          <input type="hidden" name="id" value={role.id} />
          <ConfirmSubmit label="Delete role" message="Delete this role? It must have no people on it." className="btn btn-danger" />
        </form>
      ) : null}
    </div>
  );
}
