import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Checkbox, Field, Forbidden, PageIntro, QueryBanner, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { createTestimonial, deleteTestimonial, updateTestimonial } from "@/server/admin-actions";

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "testimonials.write")) return <Forbidden permission="testimonials.write" />;
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-6">
      <PageIntro eyebrow="Site" title="Testimonials" lede="Quotes about the desk. They are not clinical outcomes." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card max-w-2xl">
        <ActionForm action={createTestimonial} submitLabel="Add quote">
          <Field label="Name" name="name" required />
          <Field label="Role" name="role" required />
          <TextArea label="Quote" name="quote" required rows={4} />
          <Checkbox label="Published" name="published" defaultChecked />
        </ActionForm>
      </div>
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="card">
            <p className="text-sm text-muted">
              {row.name}, {row.role}
            </p>
            <form action={updateTestimonial} className="mt-3 grid gap-3">
              <input type="hidden" name="id" value={row.id} />
              <TextArea label="Quote" name="quote" defaultValue={row.quote} rows={3} idPrefix={row.id} />
              <Checkbox label="Published" name="published" defaultChecked={row.published} />
              <button className="btn btn-ghost w-fit" type="submit">
                Update
              </button>
            </form>
            <form action={deleteTestimonial} className="mt-2">
              <input type="hidden" name="id" value={row.id} />
              <ConfirmSubmit label="Delete" message="Delete this quote?" />
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
