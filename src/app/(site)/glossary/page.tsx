import type { Metadata } from "next";
import Link from "next/link";
import { Empty, SearchForm } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Glossary" };

export default async function GlossaryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const q = one(query, "q").trim();
  const terms = await prisma.term.findMany({
    where: {
      active: true,
      ...(q ? { OR: [{ word: { contains: q } }, { plain: { contains: q } }] } : {}),
    },
    orderBy: { word: "asc" },
  });
  return (
    <div>
      <p className="stamp">Glossary</p>
      <h1 className="mt-4 text-5xl">Words the desk already knows.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        These definitions are stored text. They are not a reading of your report until you paste one on the desk.
      </p>
      <div className="mt-6">
        <SearchForm pathname="/glossary" q={q} placeholder="edema, nodule, narrowing…" />
      </div>
      {terms.length === 0 ? (
        <Empty title="No words matched" body="Try another spelling, or browse without a search." />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Word</th>
              <th>Plain definition</th>
            </tr>
          </thead>
          <tbody>
            {terms.map((term) => (
              <tr key={term.id}>
                <td>
                  <Link href={`/glossary/${term.id}`}>{term.word}</Link>
                </td>
                <td>{term.plain}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="disclaimer">{DISCLAIMER}</p>
    </div>
  );
}
