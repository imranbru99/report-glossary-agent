import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { linesOf } from "@/lib/text";

export const metadata: Metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <p className="stamp">Plans</p>
      <h1 className="mt-4 text-5xl">A lamp, a room, or an archive.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Prices are labels stored in the database. This demo does not charge a card. Every plan still refuses images and
        diagnostic calls.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "card ring-2 ring-blue" : "card"}>
            <h2 className="text-3xl">{plan.name}</h2>
            <p className="mt-2 text-xl text-blue-deep">{plan.priceLabel}</p>
            <p className="mt-3 text-sm text-muted">{plan.description}</p>
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
              {linesOf(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <Link className="btn btn-primary mt-8" href="/register">
        Start on the lamp plan
      </Link>
    </div>
  );
}
