import type { Metadata } from "next";
import { ReportView } from "@/components/report-view";
import { explainReport } from "@/lib/glossary";
import { prisma } from "@/lib/prisma";
import { SAMPLE_REPORT } from "@/lib/sample";

export const metadata: Metadata = { title: "Sample" };

export default async function SamplesPage() {
  const terms = await prisma.term.findMany({ where: { active: true } });
  const sample = explainReport(SAMPLE_REPORT, terms);
  const plural = explainReport("Two nodules remain.", terms);
  return (
    <div className="grid gap-8">
      <div>
        <p className="stamp">Sample</p>
        <h1 className="mt-4 text-5xl">One paste, run against the live glossary.</h1>
        <p className="mt-4 max-w-2xl text-muted">
          This page uses the same replacement function as EXPLAIN_REPORT. edematous stays because it is not the word
          edema. The sentence “Two nodules remain.” stays whole when only nodule is stored. The result is{" "}
          <span className="text-ink">{plural.explained}</span>
        </p>
      </div>
      <ReportView
        original={SAMPLE_REPORT}
        explained={sample.explained}
        matched={sample.matched.join("|")}
        untouched={sample.untouched.join("|")}
        status="EXPLAINED"
      />
    </div>
  );
}
