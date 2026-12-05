import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Field, QueryBanner, TextArea } from "@/components/ui";
import { one, type SearchParams } from "@/lib/query";
import { sendContact } from "@/server/site-actions";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div>
        <p className="stamp">Contact</p>
        <h1 className="mt-4 text-5xl">Write about the glossary, not a scan.</h1>
        <p className="mt-4 text-muted">
          Imran Ahmed keeps this desk. Email me@imrandev.bd. The public repository is https://github.com/imranbru99.
          Do not attach an image of a report. The form stores text only.
        </p>
        <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      </div>
      <div className="card">
        <ActionForm action={sendContact} submitLabel="Send message" pendingLabel="Sending…">
          <Field label="Name" name="name" required autoComplete="name" />
          <Field label="Email" name="email" type="email" required autoComplete="email" />
          <Field label="Subject" name="subject" required />
          <TextArea label="Message" name="message" required rows={6} placeholder="A glossary word, a desk question, or a correction." />
        </ActionForm>
      </div>
    </div>
  );
}
