import { ConfirmSubmit } from "@/components/confirm-submit";
import { Forbidden, PageIntro, Pager, QueryBanner, SearchForm } from "@/components/ui";
import { PAGE_SIZE } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, pageOf, type SearchParams } from "@/lib/query";
import { deleteAudit } from "@/server/admin-actions";

export default async function AuditPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "audit.read")) return <Forbidden permission="audit.read" />;
  const query = await searchParams;
  const q = one(query, "q").trim();
  const page = pageOf(query);
  const where = q ? { OR: [{ action: { contains: q } }, { entity: { contains: q } }, { meta: { contains: q } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const canDelete = hasPermission(actor, "audit.write");
  return (
    <div>
      <PageIntro eyebrow="Office" title="Audit" lede="Logins, glossary edits, and job runs. Meta names words, not a verdict." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <SearchForm pathname="/admin/audit" q={q} placeholder="Search action, entity, or note" />
      <table className="data-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Who</th>
            <th>Action</th>
            <th>Note</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDateTime(row.createdAt)}</td>
              <td>{row.user?.name ?? "System"}</td>
              <td>
                {row.action} {row.entity}
              </td>
              <td>{row.meta}</td>
              <td>
                {canDelete ? (
                  <form action={deleteAudit}>
                    <input type="hidden" name="id" value={row.id} />
                    <ConfirmSubmit label="Remove" message="Remove this audit row?" />
                  </form>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} total={total} pathname="/admin/audit" params={{ q }} />
    </div>
  );
}
