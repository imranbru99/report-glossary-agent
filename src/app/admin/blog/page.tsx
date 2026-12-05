import Link from "next/link";
import { Empty, Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "blog.write")) return <Forbidden permission="blog.write" />;
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro
        eyebrow="Site"
        title="Notes"
        lede="Published notes appear on the public reading list."
        actions={
          <Link className="btn btn-primary" href="/admin/blog/new">
            New note
          </Link>
        }
      />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      {posts.length === 0 ? (
        <Empty title="No notes" body="Write the first reading-room note." href="/admin/blog/new" action="New note" />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>State</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
                </td>
                <td>{post.published ? "Published" : "Draft"}</td>
                <td>{formatDate(post.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
