import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Glossary word" };

export default async function GlossaryWordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const term = await prisma.term.findUnique({ where: { id } });
  if (!term || !term.active) notFound();
  return (
    <article className="max-w-2xl">
      <p className="eyebrow">Glossary</p>
      <h1 className="mt-2 text-5xl">{term.word}</h1>
      <p className="report-text mt-6 text-2xl">{term.plain}</p>
      <p className="mt-4 text-muted">
        On a pasted report, this exact word is replaced with the sentence above. Nearby words, plurals, and longer
        forms stay as written unless they have their own row.
      </p>
      <p className="disclaimer">{DISCLAIMER}</p>
      <Link className="btn btn-ghost mt-4" href="/glossary">
        All words
      </Link>
    </article>
  );
}
