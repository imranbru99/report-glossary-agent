import { ConfirmSubmit } from "@/components/confirm-submit";
import { Forbidden, PageIntro, QueryBanner } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { CONTACT_STATUSES } from "@/lib/site";
import { deleteContact, updateContact } from "@/server/admin-actions";

export default async function ContactsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "contacts.read")) return <Forbidden permission="contacts.read" />;
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro eyebrow="Site" title="Messages" lede="People write about the glossary. They should not attach scans." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <ul className="grid gap-4">
        {messages.map((message) => (
          <li key={message.id} className="card">
            <p className="text-sm text-muted">
              {formatDateTime(message.createdAt)} · {message.status}
            </p>
            <h2 className="mt-1 text-2xl">{message.subject}</h2>
            <p className="text-sm">
              {message.name} · {message.email}
            </p>
            <p className="mt-2">{message.message}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <form action={updateContact} className="flex items-center gap-2">
                <input type="hidden" name="id" value={message.id} />
                <label className="text-sm" htmlFor={`status-${message.id}`}>
                  Status
                </label>
                <select id={`status-${message.id}`} name="status" defaultValue={message.status} className="select w-auto">
                  {CONTACT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button className="btn btn-ghost btn-small" type="submit">
                  Save
                </button>
              </form>
              <form action={deleteContact}>
                <input type="hidden" name="id" value={message.id} />
                <ConfirmSubmit label="Delete" message="Delete this message?" />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
