import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">About</p>
      <h1 className="mt-4 text-5xl">A reading desk for words you already have.</h1>
      <p className="mt-4 text-muted">
        Plain Report is a small desk for people who leave a clinic or a lab portal with a typed report and want the
        familiar words swapped for sentences stored ahead of time. It is software maintained as a glossary. It is not a
        clinic, a laboratory, or a second reader.
      </p>
      <p>
        The glossary lives in SQLite. A row has a word and a plain definition. When you paste a report, the job
        EXPLAIN_REPORT walks those rows and replaces matches. If the word is missing, the original spelling stays.
        That rule is the product. Guessing a definition would turn the desk into something it refuses to be.
      </p>
      <p>
        Harbor Reading Room is the sample workspace seeded with the app. The people in the seed are accounts for the
        demo, not a claim about a real practice. Reports you paste stay on your account. Staff with reports.read can
        open them in the office. Staff still cannot edit roles or delete users.
      </p>
      <p>
        Built by Imran Ahmed. Write to me@imrandev.bd or visit https://github.com/imranbru99.
      </p>
      <p>
        <Link href="/contact">Send a note</Link> if a glossary word is clumsy. Do not send an image.
      </p>
    </article>
  );
}
