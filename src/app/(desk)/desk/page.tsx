import Link from "next/link";
import { Kpi } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { glossaryEnabled } from "@/lib/settings";
import { DISCLAIMER } from "@/lib/site";

export default async function DeskHomePage() {
  const actor = await requireActor();
  const [reports, explained, terms, enabled] = await Promise.all([
    prisma.report.count({ where: { userId: actor.id } }),
    prisma.report.count({ where: { userId: actor.id, status: "EXPLAINED" } }),
    prisma.term.count({ where: { active: true } }),
    glossaryEnabled(),
  ]);
  return (
    <div className="grid gap-6">
      <header>
        <p className="eyebrow">Reading desk</p>
        <h1 className="mt-1 text-4xl">Hello, {actor.name.split(" ")[0]}.</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Paste a radiology or lab report you already have. The glossary replaces known words. Everything else stays
          as written.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Your pastes" value={reports} />
        <Kpi label="Explained" value={explained} />
        <Kpi label="Active words" value={terms} hint={enabled ? "glossaryEnabled is on" : "glossaryEnabled is off"} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" href="/desk/reports/new">
          Paste a report
        </Link>
        <Link className="btn btn-ghost" href="/desk/glossary">
          Browse the glossary
        </Link>
      </div>
      <p className="disclaimer">{DISCLAIMER}</p>
    </div>
  );
}
