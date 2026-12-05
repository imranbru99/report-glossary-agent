import { NextResponse } from "next/server";
import { audit } from "@/lib/audit";
import { getActor, hasPermission } from "@/lib/actor";
import { csvLine } from "@/lib/csv";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const actor = await getActor();
  if (!actor) return NextResponse.redirect(new URL("/login", request.url));
  if (!hasPermission(actor, "export.terms")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const terms = await prisma.term.findMany({ orderBy: { word: "asc" } });
  const lines = [csvLine(["id", "word", "plain", "note", "active"])];
  for (const term of terms) {
    lines.push(csvLine([term.id, term.word, term.plain, term.note, term.active ? "true" : "false"]));
  }
  await audit(actor.id, "export", "Term", null, `${terms.length} terms`);
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="terms.csv"',
    },
  });
}
