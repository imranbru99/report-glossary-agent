import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { DISCLAIMER } from "@/lib/site";

export const metadata: Metadata = { title: "Note" };

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug }, include: { author: true } });
  if (!post || !post.published) notFound();
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="eyebrow">{post.publishedAt ? formatDate(post.publishedAt) : "Note"}</p>
      <h1 className="mt-2 text-5xl">{post.title}</h1>
      <p className="mt-3 text-muted">{post.author ? post.author.name : "Plain Report"}</p>
      {post.content.split(/\n\n+/).map((paragraph) => (
        <p key={paragraph.slice(0, 40)} className="mt-4">
          {paragraph}
        </p>
      ))}
      <p className="disclaimer">{DISCLAIMER}</p>
      <Link className="btn btn-ghost mt-4" href="/blog">
        All notes
      </Link>
    </article>
  );
}
