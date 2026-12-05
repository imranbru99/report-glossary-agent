import type { Metadata } from "next";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">Terms</p>
      <h1 className="mt-4 text-5xl">Use the desk as a glossary, not as a clinician.</h1>
      <p>{DISCLAIMER}</p>
      <p>
        You may paste text you already have a right to copy. You may not use the desk to produce a diagnosis, to
        replace a visit, or to tell someone whether a finding is cancer. Definitions are whatever an editor saved.
        They can be incomplete. They can be wrong as English. They are still not a medical opinion.
      </p>
      <p>
        Accounts are personal. Do not share a password. Admins may remove content that tries to store a diagnostic
        verdict in the glossary. The software is provided as a demo desk without a warranty of fitness for clinical
        decisions.
      </p>
      <p>Questions about these terms: me@imrandev.bd.</p>
    </article>
  );
}
