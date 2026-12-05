import Link from "next/link";
import { logout } from "@/server/auth-actions";
import type { Actor } from "@/lib/actor";
import { hasPermission } from "@/lib/actor";
import { currentPath } from "@/lib/path";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/desk", label: "Desk" },
  { href: "/desk/reports/new", label: "Paste" },
  { href: "/desk/reports", label: "Reports" },
  { href: "/desk/glossary", label: "Glossary" },
  { href: "/desk/notifications", label: "Notices" },
  { href: "/desk/profile", label: "Profile" },
  { href: "/desk/settings", label: "Settings" },
];

export async function DeskFrame({
  actor,
  unread,
  children,
}: {
  actor: Actor;
  unread: number;
  children: React.ReactNode;
}) {
  const path = await currentPath();
  return (
    <div className="desk-frame">
      <header className="desk-bar">
        <div className="mx-auto flex w-[min(1100px,calc(100%-2rem))] flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/desk" className="flex items-center gap-2">
            <span className="mark" aria-hidden>
              Pr
            </span>
            <span className="font-serif text-xl">Reading desk</span>
          </Link>
          <p className="text-sm text-[#e7eef5]">
            {actor.name} · {actor.roleName}
            {unread > 0 ? ` · ${unread} unread` : ""}
          </p>
        </div>
        <nav className="mx-auto flex w-[min(1100px,calc(100%-2rem))] flex-wrap gap-1 pb-3" aria-label="Desk">
          {links.map((link) => {
            const current =
              link.href === "/desk" ? path === "/desk" : path === link.href || path.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="desk-link rounded px-3 py-1.5 text-sm"
                aria-current={current ? "page" : undefined}
              >
                {link.label}
                {link.href === "/desk/notifications" && unread > 0 ? ` (${unread})` : ""}
              </Link>
            );
          })}
          {hasPermission(actor, "admin.access") ? (
            <Link className="desk-link rounded px-3 py-1.5 text-sm" href="/admin">
              Office
            </Link>
          ) : null}
          <span className="ml-auto flex items-center gap-2">
            <ThemeToggle tone="bar" />
            <form action={logout}>
              <button className="btn btn-small border border-[#e7eef5] bg-transparent text-[#e7eef5]" type="submit">
                Sign out
              </button>
            </form>
          </span>
        </nav>
      </header>
      <div className="ruled">
        <div className="mx-auto w-[min(1100px,calc(100%-2rem))] py-8">{children}</div>
      </div>
    </div>
  );
}
