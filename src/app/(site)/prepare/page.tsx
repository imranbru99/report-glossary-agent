import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Prepare a paste" };

const steps = [
  "Open the written report in the portal. Leave the image viewer closed.",
  "Select the findings, the impression, or the lab comment you want to read in plainer words.",
  "Copy the text. Do not copy a screenshot, a PDF page of the scan, or a DICOM file.",
  "On the desk, name the paste and choose radiology, lab, or other typed note.",
  "Read the original beside the glossary column. Take remaining questions to the clinician who ordered the study.",
];

export default function PreparePage() {
  return (
    <article className="max-w-3xl">
      <p className="stamp">Prepare</p>
      <h1 className="mt-4 text-5xl">Copy the typed report, not the picture.</h1>
      <p className="mt-4 text-muted">
        Portals often put the scan and the words on neighboring tabs. Plain Report only wants the words. If the portal
        will not let you select text, type the sentences yourself. Do not photograph the screen.
      </p>
      <ol className="mt-6 grid gap-3">
        {steps.map((step, index) => (
          <li key={step} className="card flex gap-4">
            <span className="font-serif text-3xl text-blue">{index + 1}</span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6">
        <Link href="/register">Create a desk</Link> when the text is ready.
      </p>
    </article>
  );
}
