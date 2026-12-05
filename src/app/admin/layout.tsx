import { redirect } from "next/navigation";
import { AdminFrame } from "@/components/admin-frame";
import { hasPermission, requireActor } from "@/lib/actor";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "admin.access")) {
    redirect(hasPermission(actor, "desk.access") ? "/desk" : "/forbidden");
  }
  return (
    <main id="main" className="flex flex-1 flex-col">
      <AdminFrame actor={actor}>{children}</AdminFrame>
    </main>
  );
}
