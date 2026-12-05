import { ActionForm } from "@/components/action-form";
import { PageIntro, SelectField, TextArea, Field } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { DISCLAIMER, KIND_LABEL, REPORT_KINDS } from "@/lib/site";
import { createReport } from "@/server/desk-actions";

export default async function NewReportPage() {
  await requireActor();
  return (
    <div className="max-w-3xl">
      <PageIntro
        eyebrow="Paste"
        title="Paste a report you already have"
        lede="Typed findings or a lab comment. Leave the image in the portal."
      />
      <div className="card">
        <ActionForm action={createReport} submitLabel="Replace known words" pendingLabel="Reading the glossary…">
          <Field label="Title" name="title" required placeholder="Chest CT addendum, or CBC comment" />
          <SelectField
            label="Kind"
            name="kind"
            required
            defaultValue="RADIOLOGY"
            options={REPORT_KINDS.map((kind) => ({ value: kind, label: KIND_LABEL[kind] }))}
          />
          <TextArea
            label="Original text"
            name="original"
            required
            rows={14}
            placeholder="Paste the typed report here."
            hint="Images, DICOM files, and screenshots are refused."
          />
        </ActionForm>
      </div>
      <p className="disclaimer">{DISCLAIMER}</p>
    </div>
  );
}
