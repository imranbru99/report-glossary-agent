import Link from "next/link";
import { notFound } from "next/navigation";
import { Forbidden, PageIntro } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { DISCLAIMER } from "@/lib/site";

export default async function DeskTermPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "terms.read")) return <Forbidden permission="terms.read" />;
  const { id } = await params;
  const term = await prisma.term.findUnique({ where: { id } });
  if (!term) notFound();
  return (
    <div className="max-w-2xl">
      <PageIntro eyebrow={term.active ? "Active" : "Inactive"} title={term.word} lede={term.plain} />
      {term.note ? <p className="card text-sm">{term.note}</p> : null}
      <p className="disclaimer">{DISCLAIMER}</p>
      <Link className="btn btn-ghost mt-4" href="/desk/glossary">
        All words
      </Link>
    </div>
  );
}
