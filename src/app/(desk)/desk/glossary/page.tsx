import Link from "next/link";
import { Empty, Forbidden, PageIntro, SearchForm } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";

export default async function DeskGlossaryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "terms.read")) return <Forbidden permission="terms.read" />;
  const q = one(await searchParams, "q").trim();
  const terms = await prisma.term.findMany({
    where: {
      active: true,
      ...(q ? { OR: [{ word: { contains: q } }, { plain: { contains: q } }] } : {}),
    },
    orderBy: { word: "asc" },
  });
  return (
    <div>
      <PageIntro
        eyebrow="Glossary"
        title="Stored plain definitions"
        lede="These rows are what EXPLAIN_REPORT is allowed to substitute. Editing them happens in the office."
      />
      <SearchForm pathname="/desk/glossary" q={q} placeholder="Search words or definitions" />
      {terms.length === 0 ? (
        <Empty title="No words" body="Nothing active matched that search." />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Word</th>
              <th>Plain</th>
            </tr>
          </thead>
          <tbody>
            {terms.map((term) => (
              <tr key={term.id}>
                <td>
                  <Link href={`/desk/glossary/${term.id}`}>{term.word}</Link>
                </td>
                <td>{term.plain}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
