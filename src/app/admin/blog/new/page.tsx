import { ActionForm } from "@/components/action-form";
import { Checkbox, Field, Forbidden, PageIntro, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { createPost } from "@/server/admin-actions";

export default async function NewPostPage() {
  const actor = await requireActor();
  if (!hasPermission(actor, "blog.write")) return <Forbidden permission="blog.write" />;
  return (
    <div className="max-w-3xl">
      <PageIntro eyebrow="Notes" title="New note" lede="Explain the desk. Do not interpret a person’s report." />
      <div className="card">
        <ActionForm action={createPost} submitLabel="Save note">
          <Field label="Title" name="title" required />
          <TextArea label="Excerpt" name="excerpt" required rows={3} />
          <TextArea label="Note" name="content" required rows={12} hint="Separate paragraphs with a blank line." />
          <Checkbox label="Published" name="published" />
        </ActionForm>
      </div>
    </div>
  );
}
