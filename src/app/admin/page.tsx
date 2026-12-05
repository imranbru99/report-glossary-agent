import Link from "next/link";
import { ReadingChart } from "@/components/charts";
import { Kpi, PageIntro } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { dayKey, recentDays } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { glossaryEnabled } from "@/lib/settings";

export default async function AdminHomePage() {
  await requireActor();
  const days = recentDays(7);
  const start = new Date();
  start.setDate(start.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  const [termCount, reportCount, pendingJobs, newMessages, recent, enabled] = await Promise.all([
    prisma.term.count({ where: { active: true } }),
    prisma.report.count(),
    prisma.job.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.report.findMany({ where: { createdAt: { gte: start } }, select: { createdAt: true, status: true } }),
    glossaryEnabled(),
  ]);
  const counts = new Map(days.map((day) => [day.key, 0]));
  for (const report of recent) {
    if (report.status !== "EXPLAINED") continue;
    const key = dayKey(report.createdAt);
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return (
    <div className="grid gap-6">
      <PageIntro
        eyebrow="Office"
        title="Harbor reading room"
        lede={
          enabled
            ? "glossaryEnabled is on. EXPLAIN_REPORT may replace stored words."
            : "glossaryEnabled is off. Pastes wait, and the worker will refuse to swap words."
        }
        actions={
          <Link className="btn btn-primary" href="/admin/terms">
            Open the glossary
          </Link>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Active words" value={termCount} />
        <Kpi label="Pastes" value={reportCount} />
        <Kpi label="Pending jobs" value={pendingJobs} />
        <Kpi label="New messages" value={newMessages} />
      </div>
      <ReadingChart
        title="Explained pastes"
        description="Count of reports marked EXPLAINED on each of the last seven days."
        points={days.map((day) => ({ label: day.label, value: counts.get(day.key) ?? 0 }))}
      />
    </div>
  );
}
