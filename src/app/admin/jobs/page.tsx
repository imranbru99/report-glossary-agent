import { Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { retryJob, runOneJob, runPendingJobsAction } from "@/server/admin-actions";

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "jobs.read")) return <Forbidden permission="jobs.read" />;
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { user: true } });
  const canRun = hasPermission(actor, "jobs.run");
  return (
    <div>
      <PageIntro
        eyebrow="Queue"
        title="EXPLAIN_REPORT"
        lede="Each job carries a reportId. Unknown types fail and keep lastError."
        actions={
          canRun ? (
            <form action={runPendingJobsAction}>
              <button className="btn btn-primary" type="submit">
                Run pending jobs
              </button>
            </form>
          ) : null
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <table className="data-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Status</th>
            <th>When</th>
            <th>Error</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                {job.type}
                <span className="mt-1 block text-xs text-muted">{job.user?.name ?? "System"} · tries {job.attempts}</span>
              </td>
              <td>{job.status}</td>
              <td>{formatDateTime(job.createdAt)}</td>
              <td className="max-w-xs">{job.lastError}</td>
              <td>
                {canRun && job.status !== "DONE" ? (
                  <form action={job.status === "FAILED" ? retryJob : runOneJob}>
                    <input type="hidden" name="id" value={job.id} />
                    <button className="btn btn-ghost btn-small" type="submit">
                      {job.status === "FAILED" ? "Retry" : "Run"}
                    </button>
                  </form>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
