import Link from "next/link";
import { Forbidden, PageIntro } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";

export default async function ExportPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "export.terms") && !hasPermission(actor, "export.reports")) {
    return <Forbidden permission="export.terms" />;
  }
  return (
    <div>
      <PageIntro
        eyebrow="Office"
        title="CSV"
        lede="Exports contain the stored text. A report export is the paste itself. Treat the file with the same care."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {hasPermission(actor, "export.terms") ? (
          <article className="card">
            <h2 className="text-2xl">Glossary</h2>
            <p className="mt-2 text-sm text-muted">Word, plain definition, editor note, and whether the row is active.</p>
            <Link className="btn btn-primary mt-4" href="/admin/export/terms">
              Download terms.csv
            </Link>
          </article>
        ) : null}
        {hasPermission(actor, "export.reports") ? (
          <article className="card">
            <h2 className="text-2xl">Reports</h2>
            <p className="mt-2 text-sm text-muted">Title, kind, status, original paste, and the glossary column.</p>
            <Link className="btn btn-primary mt-4" href="/admin/export/reports">
              Download reports.csv
            </Link>
          </article>
        ) : null}
      </div>
    </div>
  );
}
