import Link from "next/link";
import { Empty, Forbidden, PageIntro, Pager, QueryBanner, SearchForm } from "@/components/ui";
import { PAGE_SIZE } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, pageOf, type SearchParams } from "@/lib/query";

export default async function TermsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "terms.read")) return <Forbidden permission="terms.read" />;
  const query = await searchParams;
  const q = one(query, "q").trim();
  const page = pageOf(query);
  const where = q ? { OR: [{ word: { contains: q } }, { plain: { contains: q } }] } : {};
  const [total, rows] = await Promise.all([
    prisma.term.count({ where }),
    prisma.term.findMany({
      where,
      orderBy: { word: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const canWrite = hasPermission(actor, "terms.write");
  return (
    <div>
      <PageIntro
        eyebrow="Glossary"
        title="Words and plain definitions"
        lede="A row replaces that whole word. It does not interpret the rest of the sentence."
        actions={
          canWrite ? (
            <Link className="btn btn-primary" href="/admin/terms/new">
              Add a word
            </Link>
          ) : null
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <SearchForm pathname="/admin/terms" q={q} placeholder="Search the glossary" />
      {rows.length === 0 ? (
        <Empty title="No words" body="Add a plain definition before the next paste." href={canWrite ? "/admin/terms/new" : undefined} action={canWrite ? "Add a word" : undefined} />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Word</th>
              <th>Plain</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/terms/${row.id}`}>{row.word}</Link>
                </td>
                <td>{row.plain}</td>
                <td>{row.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} total={total} pathname="/admin/terms" params={{ q }} />
    </div>
  );
}
