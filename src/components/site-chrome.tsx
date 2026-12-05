import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { ThemeToggle } from "./theme-toggle";
import { currentPath } from "@/lib/path";
import type { Actor } from "@/lib/actor";
import { hasPermission } from "@/lib/actor";
import { DISCLAIMER, PUBLIC_LINKS, siteName } from "@/lib/site";

export async function SiteHeader({ actor }: { actor: Actor | null }) {
  const path = await currentPath();
  const home = actor ? (hasPermission(actor, "admin.access") ? "/admin" : "/desk") : "/login";
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-[min(1100px,calc(100%-2rem))] flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" className="flex items-center gap-2 text-ink no-underline">
          <span className="mark" aria-hidden>
            Pr
          </span>
          <span className="font-serif text-2xl">{siteName}</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-4" aria-label="Primary">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
              aria-current={path === link.href || path.startsWith(`${link.href}/`) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {actor ? (
            <>
              <Link className="btn btn-primary btn-small" href={home}>
                Open desk
              </Link>
              <form action={logout}>
                <button className="btn btn-ghost btn-small" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-small" href="/login">
                Sign in
              </Link>
              <Link className="btn btn-primary btn-small" href="/register">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto grid w-[min(1100px,calc(100%-2rem))] gap-3 py-6 text-sm text-muted md:grid-cols-[1.4fr_1fr]">
        <p>{DISCLAIMER}</p>
        <nav className="flex flex-wrap gap-x-4 gap-y-2 md:justify-end" aria-label="Footer">
          <Link href="/about">About</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/features">Features</Link>
          <Link href="/prepare">Prepare</Link>
          <Link href="/samples">Sample</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Accessibility</Link>
          <Link href="/security">Security</Link>
        </nav>
      </div>
    </footer>
  );
}
