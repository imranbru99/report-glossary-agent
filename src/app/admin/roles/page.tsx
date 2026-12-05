import Link from "next/link";
import { Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";

export default async function RolesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "roles.read")) return <Forbidden permission="roles.read" />;
  const query = await searchParams;
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  const canWrite = hasPermission(actor, "roles.write");
  return (
    <div>
      <PageIntro
        eyebrow="Office"
        title="Roles"
        lede="Staff can read this list. Only an admin with roles.write can change it."
        actions={
          canWrite ? (
            <Link className="btn btn-primary" href="/admin/roles/new">
              New role
            </Link>
          ) : null
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      {!canWrite ? <p className="banner mb-4">Your role cannot edit roles or delete users.</p> : null}
      <table className="data-table">
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                <span className="mt-1 block text-sm text-muted">{role.description}</span>
              </td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
