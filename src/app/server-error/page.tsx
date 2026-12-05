import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <main id="main" className="mx-auto grid max-w-xl flex-1 content-center gap-4 px-4 py-20">
      <p className="stamp">Server error</p>
      <h1 className="text-5xl">The desk stopped before a page could render.</h1>
      <p className="text-muted">
        This is the designed stop for a failed request. It is a normal page, not a thrown error. Check the SQLite file
        and the session secret, then return home. Plain Report still will not read an image or call a finding cancer.
      </p>
      <Link className="btn btn-primary w-fit" href="/">
        Back to Plain Report
      </Link>
    </main>
  );
}
