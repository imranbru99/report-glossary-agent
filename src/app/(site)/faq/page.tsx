import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  ["Is this a diagnosis?", "No. The disclaimer on every explained report says so. The desk replaces stored words and stops."],
  ["Will it tell me if something is cancer?", "No. It will not say that a finding is cancer, and it will not say that a finding is not cancer."],
  ["Can I upload the scan?", "No. Image payloads are rejected. Paste the typed report."],
  ["What if a word is missing?", "It stays as written. Add it in the office only if you have a plain definition that does not make a medical call."],
  ["Why did nodules stay when nodule was replaced?", "The match is the whole stored word. A plural needs its own row if you want it swapped."],
  ["Who can delete my account?", "An admin with users.delete. Staff cannot delete users and cannot edit roles."],
  ["Where do the reports live?", "In the SQLite file for this app, tied to your account. This is not a hospital record system."],
  ["What is glossaryEnabled?", "A setting. When it is false, EXPLAIN_REPORT refuses to replace words. Your paste is still stored."],
];

export default function FaqPage() {
  return (
    <div className="max-w-3xl">
      <p className="stamp">FAQ</p>
      <h1 className="mt-4 text-5xl">Short answers.</h1>
      <div className="mt-8 grid gap-4">
        {faqs.map(([question, answer]) => (
          <article key={question} className="card">
            <h2 className="text-2xl">{question}</h2>
            <p className="mt-2 text-muted">{answer}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
