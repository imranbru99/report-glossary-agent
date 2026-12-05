import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Checkbox, Field, Forbidden, PageIntro, QueryBanner, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { deletePost, updatePost } from "@/server/admin-actions";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const actor = await requireActor();
  if (!hasPermission(actor, "blog.write")) return <Forbidden permission="blog.write" />;
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="grid max-w-3xl gap-4">
      <PageIntro eyebrow="Notes" title={post.title} lede={post.published ? "Published" : "Draft"} />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card">
        <ActionForm action={updatePost} submitLabel="Update note">
          <input type="hidden" name="id" value={post.id} />
          <Field label="Title" name="title" defaultValue={post.title} required />
          <Field label="Address" name="slug" defaultValue={post.slug} required />
          <TextArea label="Excerpt" name="excerpt" defaultValue={post.excerpt} required rows={3} />
          <TextArea label="Note" name="content" defaultValue={post.content} required rows={12} />
          <Checkbox label="Published" name="published" defaultChecked={post.published} />
        </ActionForm>
      </div>
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <ConfirmSubmit label="Delete note" message="Delete this note?" className="btn btn-danger" />
      </form>
    </div>
  );
}
