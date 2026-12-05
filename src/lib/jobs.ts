import { audit } from "./audit";
import { explainReport } from "./glossary";
import { prisma } from "./prisma";
import { glossaryEnabled } from "./settings";
import { JOB_EXPLAIN } from "./site";
import { excerpt } from "./text";

export type JobRunResult = { processed: number; done: number; failed: number };

export async function writeReportExplanation(reportId: string) {
  if (!(await glossaryEnabled())) {
    throw new Error("Glossary replacement is turned off because glossaryEnabled is false.");
  }
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: { user: { select: { digestEnabled: true } } },
  });
  if (!report) throw new Error("Report not found");
  if (report.status === "EXPLAINED" && report.explained) return report;

  const terms = await prisma.term.findMany({ where: { active: true }, select: { word: true, plain: true } });
  const result = explainReport(report.original, terms);
  const updated = await prisma.report.update({
    where: { id: reportId },
    data: {
      explained: result.explained,
      matched: result.matched.join("|"),
      untouched: result.untouched.join("|"),
      status: "EXPLAINED",
    },
  });

  if (report.userId && report.user?.digestEnabled !== false) {
    await prisma.notification.create({
      data: {
        userId: report.userId,
        title: result.matched.length ? "Glossary words were replaced" : "No glossary words matched",
        body: excerpt(
          result.matched.length
            ? `Replaced ${result.matched.join(", ")}. This is not a diagnosis.`
            : "No stored word matched, so the paste stays as written. This is not a diagnosis.",
          280,
        ),
      },
    });
  }
  await audit(
    report.userId,
    "explain",
    "Report",
    report.id,
    result.matched.length ? result.matched.join(", ") : "none",
  );
  return updated;
}

export async function enqueueExplainReport(reportId: string, userId: string | null) {
  const pending = await prisma.job.findMany({
    where: { type: JOB_EXPLAIN, status: { in: ["PENDING", "RUNNING"] } },
  });
  for (const job of pending) {
    try {
      const payload = JSON.parse(job.payload) as { reportId?: string };
      if (payload.reportId === reportId) return job;
    } catch {
      // A broken payload should not block a fresh job.
    }
  }
  return prisma.job.create({
    data: {
      type: JOB_EXPLAIN,
      payload: JSON.stringify({ reportId }),
      status: "PENDING",
      userId,
    },
  });
}

export async function runJob(jobId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) return { ok: false as const, message: "Job not found" };
  if (job.status === "DONE") return { ok: true as const, message: "" };

  await prisma.job.update({
    where: { id: job.id },
    data: { status: "RUNNING", startedAt: new Date(), attempts: { increment: 1 } },
  });

  try {
    if (job.type !== JOB_EXPLAIN) throw new Error(`Unknown job type ${job.type}`);
    const payload = JSON.parse(job.payload) as { reportId?: string };
    if (!payload.reportId) throw new Error("EXPLAIN_REPORT payload is missing reportId");
    await writeReportExplanation(payload.reportId);
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "DONE", finishedAt: new Date(), lastError: "" },
    });
    return { ok: true as const, message: "" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Job failed";
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "FAILED", finishedAt: new Date(), lastError: message },
    });
    const held = message.includes("glossaryEnabled is false");
    if (!held) {
      try {
        const payload = JSON.parse(job.payload) as { reportId?: string };
        if (payload.reportId) {
          await prisma.report.update({
            where: { id: payload.reportId },
            data: { status: "FAILED" },
          });
        }
      } catch {
        // The report row may already be gone.
      }
    }
    return { ok: false as const, message };
  }
}

export async function processPendingJobs(): Promise<JobRunResult> {
  const jobs = await prisma.job.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  let done = 0;
  let failed = 0;
  for (const job of jobs) {
    const result = await runJob(job.id);
    if (result.ok) done += 1;
    else failed += 1;
  }
  return { processed: jobs.length, done, failed };
}
