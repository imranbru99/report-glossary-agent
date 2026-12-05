import type { Metadata } from "next";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">Method</p>
      <h1 className="mt-4 text-5xl">How a word is replaced.</h1>
      <ol className="mt-6 list-decimal space-y-3 pl-5">
        <li>Active glossary rows are loaded. A row whose plain text tries to call cancer, or to offer a second opinion, is skipped.</li>
        <li>Rows are ordered by length, then alphabetically, so a longer phrase wins over a shorter word inside it.</li>
        <li>The match is a whole word, ignoring letter case. Punctuation around the word stays put.</li>
        <li>The matched token is replaced with the plain definition exactly as it is stored. Nothing is added after the paragraph.</li>
        <li>Every other token stays as written, including clinical words that were never entered.</li>
        <li>The job records which glossary words matched and which longer leftovers were left alone.</li>
      </ol>
      <h2 className="mt-8 text-3xl">The flag</h2>
      <p>
        glossaryEnabled is a Setting. When it is not true, EXPLAIN_REPORT fails and records the reason. The original
        paste remains. Turn the flag back on from the office and run the job again.
      </p>
      <h2 className="mt-8 text-3xl">What the job payload looks like</h2>
      <p>
        The type is EXPLAIN_REPORT. The payload is a JSON object with reportId. Unknown job types fail and keep
        lastError. A finished job is not run a second time unless someone queues the report again, which clears the
        explained column first.
      </p>
      <p className="disclaimer">{DISCLAIMER}</p>
    </article>
  );
}
