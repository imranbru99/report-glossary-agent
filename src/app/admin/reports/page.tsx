import Link from "next/link";
import { Empty, Forbidden, PageIntro, Pager, QueryBanner, SearchForm, SelectField } from "@/components/ui";
import { PAGE_SIZE } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, pageOf, type SearchParams } from "@/lib/query";
import { KIND_LABEL, REPORT_KINDS, kindLabel } from "@/lib/site";

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "reports.read")) return <Forbidden permission="reports.read" />;
  const query = await searchParams;
  const q = one(query, "q").trim();
  const kind = one(query, "kind");
  const page = pageOf(query);
  const where = {
    ...(kind && (REPORT_KINDS as readonly string[]).includes(kind) ? { kind } : {}),
    ...(q ? { OR: [{ title: { contains: q } }, { original: { contains: q } }] } : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return (
    <div>
      <PageIntro eyebrow="Office" title="All pastes" lede="Original text and the glossary column. This is not a second read." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <SearchForm
        pathname="/admin/reports"
        q={q}
        placeholder="Search titles or pasted text"
        extra={
          <SelectField
            label="Kind"
            name="kind"
            defaultValue={kind}
            options={[{ value: "", label: "Any kind" }, ...REPORT_KINDS.map((item) => ({ value: item, label: KIND_LABEL[item] }))]}
          />
        }
      />
      {rows.length === 0 ? (
        <Empty title="No reports" body="Pastes from the reading desk will show up here." />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Owner</th>
              <th>Kind</th>
              <th>Status</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/reports/${row.id}`}>{row.title}</Link>
                </td>
                <td>{row.user?.name ?? "Removed account"}</td>
                <td>{kindLabel(row.kind)}</td>
                <td>{row.status}</td>
                <td>{formatDateTime(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} total={total} pathname="/admin/reports" params={{ q, kind }} />
    </div>
  );
}
