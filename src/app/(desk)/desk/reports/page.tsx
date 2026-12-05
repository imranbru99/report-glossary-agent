import Link from "next/link";
import { Empty, PageIntro, Pager, QueryBanner, SearchForm } from "@/components/ui";
import { PAGE_SIZE } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, pageOf, type SearchParams } from "@/lib/query";
import { kindLabel } from "@/lib/site";

export default async function DeskReportsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  const query = await searchParams;
  const q = one(query, "q").trim();
  const page = pageOf(query);
  const where = {
    userId: actor.id,
    ...(q ? { OR: [{ title: { contains: q } }, { original: { contains: q } }] } : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.report.count({ where }),
    prisma.report.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return (
    <div>
      <PageIntro
        eyebrow="Desk"
        title="Your reports"
        lede="Only pastes on this account. The office keeps a separate list for staff."
        actions={
          <Link className="btn btn-primary" href="/desk/reports/new">
            Paste
          </Link>
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <SearchForm pathname="/desk/reports" q={q} placeholder="Search titles or pasted text" />
      {rows.length === 0 ? (
        <Empty title="No pastes yet" body="The first report you paste will wait here, original beside the plain column." href="/desk/reports/new" action="Paste a report" />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Kind</th>
              <th>Status</th>
              <th>Pasted</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/desk/reports/${row.id}`}>{row.title}</Link>
                </td>
                <td>{kindLabel(row.kind)}</td>
                <td>{row.status}</td>
                <td>{formatDateTime(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} total={total} pathname="/desk/reports" params={{ q }} />
    </div>
  );
}
