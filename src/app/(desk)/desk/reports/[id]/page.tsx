import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { ReportView } from "@/components/report-view";
import { PageIntro, QueryBanner } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { kindLabel } from "@/lib/site";
import { deleteOwnReport, requeueOwnReport } from "@/server/desk-actions";

export default async function DeskReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  const { id } = await params;
  const query = await searchParams;
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report || report.userId !== actor.id) notFound();
  return (
    <div className="grid gap-4">
      <PageIntro
        eyebrow={kindLabel(report.kind)}
        title={report.title}
        lede={`${report.status} · pasted ${formatDateTime(report.createdAt)}`}
        actions={
          <Link className="btn btn-ghost" href="/desk/reports">
            All pastes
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
        <form action={requeueOwnReport}>
          <input type="hidden" name="id" value={report.id} />
          <button className="btn btn-ghost" type="submit">
            Run the glossary again
          </button>
        </form>
        <form action={deleteOwnReport}>
          <input type="hidden" name="id" value={report.id} />
          <ConfirmSubmit label="Delete this paste" message="Remove this report from your desk?" className="btn btn-danger" />
        </form>
      </div>
    </div>
  );
}
