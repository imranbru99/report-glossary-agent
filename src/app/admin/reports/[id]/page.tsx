import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { ReportView } from "@/components/report-view";
import { Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { kindLabel } from "@/lib/site";
import { deleteReport, requeueReport } from "@/server/admin-actions";

export default async function AdminReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  if (!hasPermission(actor, "reports.read")) return <Forbidden permission="reports.read" />;
  const { id } = await params;
  const query = await searchParams;
  const report = await prisma.report.findUnique({ where: { id }, include: { user: true } });
  if (!report) notFound();
  return (
    <div className="grid gap-4">
      <PageIntro
        eyebrow={kindLabel(report.kind)}
        title={report.title}
        lede={`${report.status} · ${report.user?.name ?? "Removed account"} · ${formatDateTime(report.createdAt)}`}
        actions={
          <Link className="btn btn-ghost" href="/admin/reports">
            All reports
          </Link>
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <ReportView
        original={report.original}
        explained={report.explained}
        matched={report.matched}
        untouched={report.untouched}
        status={report.status}
      />
      <div className="flex flex-wrap gap-2">
        {hasPermission(actor, "jobs.run") ? (
          <form action={requeueReport}>
            <input type="hidden" name="id" value={report.id} />
            <button className="btn btn-ghost" type="submit">
              Run EXPLAIN_REPORT again
            </button>
          </form>
        ) : null}
        {hasPermission(actor, "reports.delete") ? (
          <form action={deleteReport}>
            <input type="hidden" name="id" value={report.id} />
            <ConfirmSubmit label="Delete report" message="Delete this pasted report?" className="btn btn-danger" />
          </form>
        ) : null}
      </div>
    </div>
  );
}
