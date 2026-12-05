import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="card max-w-xl">
      <p className="stamp">Missing</p>
      <h1 className="mt-3 text-4xl">That public page is not filed.</h1>
      <Link className="btn btn-primary mt-4" href="/">
        Back home
      </Link>
    </div>
  );
}
