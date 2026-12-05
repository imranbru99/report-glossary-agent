import { ActionForm } from "@/components/action-form";
import { Checkbox, Field, Forbidden, PageIntro, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { createTerm } from "@/server/admin-actions";

export default async function NewTermPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "terms.write")) return <Forbidden permission="terms.write" />;
  return (
    <div className="max-w-2xl">
      <PageIntro
        eyebrow="Glossary"
        title="Add a word"
        lede="Write what the word means in ordinary language. Do not say whether a finding is cancer."
      />
      <div className="card">
        <ActionForm action={createTerm} submitLabel="Save word">
          <Field label="Word" name="word" required placeholder="effusion" hint="Lower case. Whole word. At least 3 letters." />
          <TextArea label="Plain definition" name="plain" required rows={4} placeholder="fluid the report says has collected in a space" />
          <TextArea label="Editor note" name="note" rows={3} hint="Shown to staff. Never inserted into a report." />
          <Checkbox label="Active for EXPLAIN_REPORT" name="active" defaultChecked />
        </ActionForm>
      </div>
    </div>
  );
}
