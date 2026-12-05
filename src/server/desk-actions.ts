"use server";

import { audit } from "@/lib/audit";
import { hasPermission, requireActor } from "@/lib/actor";
import type { FormState } from "@/lib/forms";
import { looksLikeImage } from "@/lib/glossary";
import { errorRedirect, noticeRedirect } from "@/lib/http";
import { enqueueExplainReport, runJob } from "@/lib/jobs";
import { prisma } from "@/lib/prisma";
import { glossaryEnabled } from "@/lib/settings";
import { REPORT_KINDS, type ReportKind } from "@/lib/site";
import { clip, str } from "@/lib/text";

function isKind(value: string): value is ReportKind {
  return (REPORT_KINDS as readonly string[]).includes(value);
}

export async function createReport(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireActor();
  if (!hasPermission(actor, "reports.write") && !hasPermission(actor, "desk.access")) {
    return { error: "You cannot paste a report on this desk." };
  }
  const title = clip(str(formData, "title"), 120);
  const kind = str(formData, "kind");
  const original = str(formData, "original");
  if (title.length < 2) return { error: "Name this paste so you can find it later." };
  if (!isKind(kind)) return { error: "Choose a radiology report, a lab report, or another typed note." };
  if (original.length < 12) return { error: "Paste the typed report. A few words are not enough." };
  if (original.length > 24000) return { error: "That paste is longer than 24,000 characters." };
  if (looksLikeImage(original)) {
    return { error: "Plain Report does not read images. Paste the typed words from the report." };
  }

  const report = await prisma.report.create({
    data: { title, kind, original, explained: "", status: "QUEUED", userId: actor.id },
  });
  const job = await enqueueExplainReport(report.id, actor.id);
  await audit(actor.id, "create", "Report", report.id, title);

  if (await glossaryEnabled()) {
    const result = await runJob(job.id);
    if (!result.ok) errorRedirect(`/desk/reports/${report.id}`, result.message);
    noticeRedirect(
      `/desk/reports/${report.id}`,
      "Glossary words were replaced where the database had a definition. This is not a diagnosis.",
    );
  }
  noticeRedirect(
    `/desk/reports/${report.id}`,
    "Saved. Glossary replacement stays off until glossaryEnabled is true.",
  );
}

export async function requeueOwnReport(formData: FormData) {
  const actor = await requireActor();
  const id = str(formData, "id");
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report || report.userId !== actor.id) errorRedirect("/desk/reports", "That report is not on your desk.");
  await prisma.report.update({
    where: { id },
    data: { status: "QUEUED", explained: "", matched: "", untouched: "" },
  });
  const job = await enqueueExplainReport(id, actor.id);
  await audit(actor.id, "requeue", "Report", id, report.title);
  if (await glossaryEnabled()) {
    const result = await runJob(job.id);
    if (!result.ok) errorRedirect(`/desk/reports/${id}`, result.message);
    noticeRedirect(`/desk/reports/${id}`, "The glossary ran again. This is not a diagnosis.");
  }
  noticeRedirect(`/desk/reports/${id}`, "Queued. The glossary flag is off, so the words stay as pasted.");
}

export async function deleteOwnReport(formData: FormData) {
  const actor = await requireActor();
  const id = str(formData, "id");
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report || report.userId !== actor.id) errorRedirect("/desk/reports", "That report is not on your desk.");
  await prisma.report.delete({ where: { id } });
  await audit(actor.id, "delete", "Report", id, report.title);
  noticeRedirect("/desk/reports", "The paste was removed from your desk.");
}

export async function markNotificationRead(formData: FormData) {
  const actor = await requireActor();
  const id = str(formData, "id");
  await prisma.notification.updateMany({ where: { id, userId: actor.id }, data: { read: true } });
  noticeRedirect("/desk/notifications", "Notice marked read.");
}

export async function markAllNotificationsRead() {
  const actor = await requireActor();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  noticeRedirect("/desk/notifications", "All notices marked read.");
}
