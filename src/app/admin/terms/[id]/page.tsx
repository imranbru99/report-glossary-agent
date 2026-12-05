import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Checkbox, Field, Forbidden, PageIntro, QueryBanner, TextArea } from "@/components/ui";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { deleteTerm, updateTerm } from "@/server/admin-actions";

export default async function EditTermPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  if (!hasPermission(actor, "terms.read")) return <Forbidden permission="terms.read" />;
  const { id } = await params;
  const query = await searchParams;
  const term = await prisma.term.findUnique({ where: { id } });
  if (!term) notFound();
  const canWrite = hasPermission(actor, "terms.write");
  const canDelete = hasPermission(actor, "terms.delete");
  return (
    <div className="grid max-w-2xl gap-4">
      <PageIntro eyebrow="Glossary" title={term.word} lede={term.plain} />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      {canWrite ? (
        <div className="card">
          <ActionForm action={updateTerm} submitLabel="Save word">
            <input type="hidden" name="id" value={term.id} />
            <Field label="Word" name="word" defaultValue={term.word} required />
            <TextArea label="Plain definition" name="plain" defaultValue={term.plain} required rows={4} />
            <TextArea label="Editor note" name="note" defaultValue={term.note} rows={3} />
            <Checkbox label="Active for EXPLAIN_REPORT" name="active" defaultChecked={term.active} />
          </ActionForm>
        </div>
      ) : (
        <p className="card">{term.note || "No editor note."}</p>
      )}
      {canDelete ? (
        <form action={deleteTerm}>
          <input type="hidden" name="id" value={term.id} />
          <ConfirmSubmit label="Delete word" message="Remove this glossary word? Past reports keep their saved text." className="btn btn-danger" />
        </form>
      ) : null}
    </div>
  );
}
