import Link from "next/link";
import { Empty, Forbidden, PageIntro, Pager, QueryBanner, SearchForm } from "@/components/ui";
import { PAGE_SIZE } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, pageOf, type SearchParams } from "@/lib/query";

export default async function UsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "users.read")) return <Forbidden permission="users.read" />;
  const query = await searchParams;
  const q = one(query, "q").trim();
  const page = pageOf(query);
  const where = q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      include: { role: true },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return (
    <div>
      <PageIntro
        eyebrow="Office"
        title="People"
        lede="Staff can edit accounts. Staff cannot delete users or change a role."
        actions={
          hasPermission(actor, "users.write") ? (
            <Link className="btn btn-primary" href="/admin/users/new">
              New account
            </Link>
          ) : null
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <SearchForm pathname="/admin/users" q={q} placeholder="Search name or email" />
      {rows.length === 0 ? (
        <Empty title="No accounts" body="No person matched that search." />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/users/${row.id}`}>{row.name}</Link>
                </td>
                <td>{row.email}</td>
                <td>{row.role.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} total={total} pathname="/admin/users" params={{ q }} />
    </div>
  );
}
