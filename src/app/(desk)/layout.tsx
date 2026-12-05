import { redirect } from "next/navigation";
import { DeskFrame } from "@/components/desk-frame";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "desk.access")) redirect("/forbidden");
  const unread = await prisma.notification.count({ where: { userId: actor.id, read: false } });
  return (
    <main id="main" className="flex flex-1 flex-col">
      <DeskFrame actor={actor} unread={unread}>
        {children}
      </DeskFrame>
    </main>
  );
}
