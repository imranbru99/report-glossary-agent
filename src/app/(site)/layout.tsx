import { getActor } from "@/lib/actor";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const actor = await getActor();
  return (
    <div className="light-table">
      <div className="film-edge" aria-hidden />
      <div className="reading">
        <SiteHeader actor={actor} />
        <div className="reading-body">
          <main id="main">{children}</main>
        </div>
        <SiteFooter />
      </div>
    </div>
  );
}
