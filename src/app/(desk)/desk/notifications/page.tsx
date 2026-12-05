import { Empty, PageIntro, QueryBanner } from "@/components/ui";
import { requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { markAllNotificationsRead, markNotificationRead } from "@/server/desk-actions";

export default async function DeskNotificationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: actor.id },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <div className="grid gap-4">
      <PageIntro
        eyebrow="Notices"
        title="Desk notices"
        lede="A notice says the glossary ran. It does not interpret the finding."
        actions={
          notes.some((note) => !note.read) ? (
            <form action={markAllNotificationsRead}>
              <button className="btn btn-ghost" type="submit">
                Mark all read
              </button>
            </form>
          ) : null
        }
      />
      <QueryBanner notice={one(query, "notice")} />
      {notes.length === 0 ? (
        <Empty title="No notices" body="When EXPLAIN_REPORT finishes a paste, a short note lands here if notices are on." />
      ) : (
        <ul className="grid gap-3">
          {notes.map((note) => (
            <li key={note.id} className="card">
              <p className="text-sm text-muted">
                {formatDateTime(note.createdAt)}
                {note.read ? " · read" : " · unread"}
              </p>
              <h2 className="mt-1 text-2xl">{note.title}</h2>
              <p className="mt-2">{note.body}</p>
              {note.read ? null : (
                <form action={markNotificationRead} className="mt-3">
                  <input type="hidden" name="id" value={note.id} />
                  <button className="btn btn-ghost btn-small" type="submit">
                    Mark read
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
