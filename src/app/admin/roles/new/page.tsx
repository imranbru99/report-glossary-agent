import { ActionForm } from "@/components/action-form";
import { PermissionFields } from "@/components/permission-fields";
import { Field, Forbidden, PageIntro, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { createRole } from "@/server/admin-actions";

export default async function NewRolePage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "roles.write")) return <Forbidden permission="roles.write" />;
  return (
    <div className="max-w-2xl">
      <PageIntro eyebrow="Office" title="New role" lede="System roles ADMIN, STAFF, and USER already exist and cannot be renamed." />
      <div className="card">
        <ActionForm action={createRole} submitLabel="Create role">
          <Field label="Name" name="name" required placeholder="EDITOR" />
          <TextArea label="Description" name="description" rows={3} />
          <PermissionFields selected={new Set()} />
        </ActionForm>
      </div>
    </div>
  );
}
