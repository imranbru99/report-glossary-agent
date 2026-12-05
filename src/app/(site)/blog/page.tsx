import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Notes" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <div>
      <p className="stamp">Notes</p>
      <h1 className="mt-4 text-5xl">Reading-room notes.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        These notes explain the desk. They are not commentaries on a person’s scan.
      </p>
      {posts.length === 0 ? (
        <div className="mt-6">
          <Empty title="No notes yet" body="Published notes will appear here." />
        </div>
      ) : (
        <ul className="mt-8 grid gap-4">
          {posts.map((post) => (
            <li key={post.id} className="card">
              <p className="text-sm text-muted">{post.publishedAt ? formatDate(post.publishedAt) : "Draft"}</p>
              <h2 className="mt-1 text-3xl">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-2 text-muted">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
