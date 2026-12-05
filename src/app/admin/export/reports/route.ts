import { NextResponse } from "next/server";
import { audit } from "@/lib/audit";
import { getActor, hasPermission } from "@/lib/actor";
import { csvLine } from "@/lib/csv";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const actor = await getActor();
  if (!actor) return NextResponse.redirect(new URL("/login", request.url));
  if (!hasPermission(actor, "export.reports")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const reports = await prisma.report.findMany({ orderBy: { createdAt: "desc" } });
  const lines = [csvLine(["id", "title", "kind", "status", "original", "explained", "matched", "createdAt"])];
  for (const report of reports) {
    lines.push(
      csvLine([
        report.id,
        report.title,
        report.kind,
        report.status,
        report.original,
        report.explained,
        report.matched,
        report.createdAt.toISOString(),
      ]),
    );
  }
  await audit(actor.id, "export", "Report", null, `${reports.length} reports`);
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="reports.csv"',
    },
  });
}
