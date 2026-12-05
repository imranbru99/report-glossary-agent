import Link from "next/link";
import { ReportView } from "@/components/report-view";
import { explainReport } from "@/lib/glossary";
import { prisma } from "@/lib/prisma";
import { SAMPLE_REPORT } from "@/lib/sample";
import { DISCLAIMER } from "@/lib/site";
import { linesOf } from "@/lib/text";

export default async function HomePage() {
  const [terms, testimonials, plans] = await Promise.all([
    prisma.term.findMany({ where: { active: true }, orderBy: { word: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  const sample = explainReport(SAMPLE_REPORT, terms);

  return (
    <div className="grid gap-14">
      <section className="grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="stamp">Reading room</p>
          <h1 className="mt-4 text-5xl leading-[1.05] tracking-tight md:text-6xl">
            Paste the report you already have. Known words become plain language.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Plain Report keeps a glossary in the database. Each stored word in a radiology or lab paste is replaced
            with its plain definition. Words the glossary does not know stay as written.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link className="btn btn-primary" href="/register">
              Open a reading desk
            </Link>
            <Link className="btn btn-ghost" href="/limits">
              What this desk will not do
            </Link>
          </div>
          <p className="disclaimer">{DISCLAIMER}</p>
        </div>
        <div className="card">
          <p className="eyebrow">Live sample</p>
          <h2 className="mt-2 text-3xl">The seeded glossary, applied to one typed note.</h2>
          <p className="mt-3 text-sm text-muted">
            {sample.matched.length} stored word{sample.matched.length === 1 ? "" : "s"} replaced.{" "}
            {sample.untouched.length} longer word{sample.untouched.length === 1 ? "" : "s"} left as written, including
            any clinical word that is not in the glossary.
          </p>
          <p className="report-text mt-4 text-base">{sample.explained}</p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["No images", "Paste typed findings and impressions. Scans, DICOM files, and photos are refused."],
          ["No second opinion", "The desk swaps stored words. It does not re-read the study or argue with the author."],
          ["No cancer call", "A word such as benign becomes “a word your clinician must interpret.” The desk does not say whether a finding is cancer."],
        ].map(([title, body]) => (
          <article key={title} className="card">
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section>
        <p className="eyebrow">Eight stored words</p>
        <h2 className="mt-2 text-4xl">The glossary is a table, not a model.</h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {terms.map((term) => (
            <li key={term.id} className="card">
              <p className="font-semibold">{term.word}</p>
              <p className="mt-1 text-sm text-muted">{term.plain}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 md:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="eyebrow">How a paste moves</p>
          <h2 className="mt-2 text-4xl">EXPLAIN_REPORT writes the plain column.</h2>
          <p className="mt-3 text-muted">
            The flag glossaryEnabled can hold the queue. Questions about what a finding means still belong with the
            clinician who ordered the study.
          </p>
          <Link className="btn btn-ghost mt-4" href="/method">
            Read the matching rules
          </Link>
        </div>
        <ol className="grid gap-3">
          {[
            "You paste text you already have and give it a short title.",
            "The desk stores the original and queues a job of type EXPLAIN_REPORT.",
            "The job loads active glossary rows and replaces whole words, longest phrase first.",
            "Unmatched words stay in place. The plain column is saved beside the original.",
          ].map((step, index) => (
            <li key={step} className="card flex gap-4">
              <span className="font-serif text-3xl text-blue">{index + 1}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {testimonials.length ? (
        <section className="grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote key={item.id} className="card">
              <p>{item.quote}</p>
              <footer className="mt-3 text-sm text-muted">
                {item.name}, {item.role}
              </footer>
            </blockquote>
          ))}
        </section>
      ) : null}

      {plans.length ? (
        <section>
          <h2 className="text-4xl">Plans</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <article key={plan.id} className="card">
                <h3 className="text-2xl">{plan.name}</h3>
                <p className="mt-1 font-semibold text-blue-deep">{plan.priceLabel}</p>
                <p className="mt-2 text-sm text-muted">{plan.description}</p>
                <ul className="mt-3 list-disc pl-5 text-sm">
                  {linesOf(plan.features).map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ) : null}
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
