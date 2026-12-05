import type { Metadata } from "next";

export const metadata: Metadata = { title: "Features" };

const features = [
  ["Glossary table", "Each term stores a word and a plain definition. Inactive rows are skipped by the job."],
  ["Side-by-side paste", "The original text stays. The explained column is the same text with known words replaced."],
  ["Whole-word match", "edema does not swallow edematous. nodules stays if only nodule is stored."],
  ["Longer phrase first", "A multi-word row is tried before a shorter word inside it."],
  ["EXPLAIN_REPORT", "Pasting enqueues a job. The office can run the queue, or npm run jobs can drain it."],
  ["glossaryEnabled", "A setting turns replacement off. Pastes can still be saved. The worker refuses to swap words."],
  ["Roles", "Admin, staff, and reader. Staff lack roles.write and users.delete."],
  ["CSV", "Export glossary rows and pasted reports from the office. The file contains the text that was stored."],
  ["Notices", "When a paste is explained, the owner can receive a short desk notice. The notice is not a diagnosis."],
  ["Audit", "Logins, glossary edits, and job runs leave a row. The meta line names words, not a verdict."],
];

export default function FeaturesPage() {
  return (
    <div>
      <p className="stamp">Features</p>
      <h1 className="mt-4 text-5xl">What the desk actually does.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Every feature below is a stored record or a replacement rule. None of them reads a picture or decides a disease.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {features.map(([title, body]) => (
          <li key={title} className="card">
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
