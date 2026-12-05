import { DISCLAIMER } from "@/lib/site";
import { pipeList } from "@/lib/text";

export function ReportView({
  original,
  explained,
  matched,
  untouched,
  status,
}: {
  original: string;
  explained: string;
  matched: string;
  untouched: string;
  status: string;
}) {
  const swapped = pipeList(matched);
  const left = pipeList(untouched);
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="swap-pane">
          <h2 className="text-2xl">As pasted</h2>
          <p className="mt-1 text-sm text-muted">The typed report, unchanged.</p>
          <p className="report-text mt-4">{original}</p>
        </article>
        <article className="swap-pane">
          <h2 className="text-2xl">Glossary applied</h2>
          <p className="mt-1 text-sm text-muted">
            {status === "EXPLAINED"
              ? "Known words were replaced with the plain definitions stored in the database."
              : "EXPLAIN_REPORT has not written a replacement yet."}
          </p>
          <p className="report-text mt-4">{explained || "Waiting for the glossary job."}</p>
        </article>
      </div>
      <div className="card">
        <h2 className="text-2xl">Words the glossary knew</h2>
        {swapped.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {swapped.map((word) => (
              <li key={word} className="chip">
                {word}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">No stored word matched. The paste stays as written.</p>
        )}
        <h3 className="mt-5 text-xl">Words left as written</h3>
        {left.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {left.map((word) => (
              <li key={word} className="chip">
                {word}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">Nothing longer than a short function word was left outside the glossary.</p>
        )}
        <p className="disclaimer">{DISCLAIMER}</p>
      </div>
    </div>
  );
}
