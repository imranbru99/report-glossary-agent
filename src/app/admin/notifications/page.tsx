import { ActionForm } from "@/components/action-form";
import { Field, Forbidden, PageIntro, QueryBanner, SelectField, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { sendNotification } from "@/server/admin-actions";

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "notifications.write")) return <Forbidden permission="notifications.write" />;
  const query = await searchParams;
  const [users, notes] = await Promise.all([
    prisma.user.findMany({ orderBy: { name: "asc" } }),
    prisma.notification.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  return (
    <div className="grid gap-6">
      <PageIntro eyebrow="Office" title="Notices" lede="A notice is a short message. It is not a reading of a report." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card max-w-2xl">
        <ActionForm action={sendNotification} submitLabel="Send notice">
          <SelectField
            label="Person"
            name="userId"
            required
            options={users.map((user) => ({ value: user.id, label: `${user.name} (${user.email})` }))}
          />
          <Field label="Title" name="title" required />
          <TextArea label="Body" name="body" required rows={4} />
        </ActionForm>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>When</th>
            <th>Person</th>
            <th>Title</th>
          </tr>
        </thead>
        <tbody>
          {notes.map((note) => (
            <tr key={note.id}>
              <td>{formatDateTime(note.createdAt)}</td>
              <td>{note.user.name}</td>
              <td>
                {note.title}
                <span className="mt-1 block text-sm text-muted">{note.body}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
