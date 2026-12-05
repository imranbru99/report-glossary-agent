import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not allowed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="mx-auto grid max-w-xl flex-1 content-center gap-4 px-4 py-20">
      <p className="stamp">Not allowed</p>
      <h1 className="text-5xl">That action is outside your role.</h1>
      <p className="text-muted">
        Staff can tend the glossary, the queue, and the public site. Staff cannot change roles or delete users. Readers
        paste their own reports and read the plain words that were stored.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" href="/desk">
          Reading desk
        </Link>
        <Link className="btn btn-ghost" href="/">
          Home
        </Link>
      </div>
    </main>
  );
}
