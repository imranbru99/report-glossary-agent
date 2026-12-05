import type { Metadata } from "next";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Limits" };

const limits = [
  {
    title: "It does not read images",
    body: "A data URL, a DICOM preamble, or a uuencoded blob is rejected. Mentioning a CT or an MRI in typed prose is allowed, because that is still words. The picture itself never enters the glossary.",
  },
  {
    title: "It does not give a second opinion",
    body: "There is no score, no comparison with a population, and no sentence that says the author of the report was right or wrong. The plain column is a substitution, not a review.",
  },
  {
    title: "It does not say whether a finding is cancer",
    body: "Definitions that contain cancer, malignancy, carcinoma, metastasis, tumor, or “second opinion” cannot be saved. The seeded plain text for benign is “a word your clinician must interpret.”",
  },
  {
    title: "Unmatched clinical words stay as written",
    body: "hypodense, nodules, and any other token that is not an exact glossary word remain in both columns. The desk lists some of those leftovers so you can see what was not swapped. It does not define them.",
  },
];

export default function LimitsPage() {
  return (
    <div>
      <p className="stamp">Limits</p>
      <h1 className="mt-4 text-5xl">Four boundaries that do not move.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{DISCLAIMER}</p>
      <div className="mt-8 grid gap-4">
        {limits.map((item) => (
          <article key={item.title} className="card">
            <h2 className="text-2xl">{item.title}</h2>
            <p className="mt-2 text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
