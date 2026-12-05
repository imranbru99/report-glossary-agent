import Link from "next/link";
import { logout } from "@/server/auth-actions";
import type { Actor } from "@/lib/actor";
import { currentPath } from "@/lib/path";
import { ThemeToggle } from "./theme-toggle";

const groups = [
  {
    label: "Reading room",
    links: [
      { href: "/admin", label: "Overview" },
      { href: "/admin/reports", label: "Reports" },
      { href: "/admin/terms", label: "Glossary" },
      { href: "/admin/jobs", label: "Jobs" },
    ],
  },
  {
    label: "Office",
    links: [
      { href: "/admin/users", label: "Users" },
      { href: "/admin/roles", label: "Roles" },
      { href: "/admin/audit", label: "Audit" },
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/notifications", label: "Notices" },
      { href: "/admin/export", label: "Export" },
    ],
  },
  {
    label: "Site",
    links: [
      { href: "/admin/blog", label: "Notes" },
      { href: "/admin/contacts", label: "Messages" },
      { href: "/admin/testimonials", label: "Testimonials" },
      { href: "/admin/pricing", label: "Plans" },
      { href: "/admin/media", label: "Media" },
    ],
  },
];

export async function AdminFrame({ actor, children }: { actor: Actor; children: React.ReactNode }) {
  const path = await currentPath();
  return (
    <div className="admin-frame">
      <aside className="admin-rail">
        <Link href="/admin" className="flex items-center gap-2 px-2">
          <span className="mark" aria-hidden>
            Pr
          </span>
          <span>
            <span className="block font-serif text-xl leading-none">Plain Report</span>
            <span className="text-xs tracking-[0.14em] text-[#8eb7ef] uppercase">Office</span>
          </span>
        </Link>
        <p className="mt-4 px-2 text-sm text-[#e7eef5]/80">
          {actor.name}
          <span className="block text-xs">{actor.roleName}</span>
        </p>
        <nav className="mt-5 grid gap-4" aria-label="Admin">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-2 text-[0.68rem] font-bold tracking-[0.16em] text-[#8eb7ef] uppercase">{group.label}</p>
              <div className="mt-1 grid">
                {group.links.map((link) => {
                  const current =
                    link.href === "/admin" ? path === "/admin" : path === link.href || path.startsWith(`${link.href}/`);
                  return (
                    <Link key={link.href} href={link.href} className="rail-link" aria-current={current ? "page" : undefined}>
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-6 flex flex-wrap gap-2 px-2">
          <ThemeToggle tone="bar" />
          <Link className="btn btn-small border border-[#e7eef5] bg-transparent text-[#e7eef5]" href="/desk">
            Desk
          </Link>
          <form action={logout}>
            <button className="btn btn-small border border-[#e7eef5] bg-transparent text-[#e7eef5]" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-sheet">{children}</div>
    </div>
  );
}
