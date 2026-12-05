import { ActionForm } from "@/components/action-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Checkbox, Field, Forbidden, PageIntro, QueryBanner, TextArea } from "@/components/ui";
import { hasPermission, requireActor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type SearchParams } from "@/lib/query";
import { createPlan, deletePlan, updatePlan } from "@/server/admin-actions";

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await requireActor();
  if (!hasPermission(actor, "pricing.write")) return <Forbidden permission="pricing.write" />;
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-6">
      <PageIntro eyebrow="Site" title="Plans" lede="Labels only. This demo does not charge a card." />
      <QueryBanner notice={one(query, "notice")} error={one(query, "error")} />
      <div className="card max-w-2xl">
        <ActionForm action={createPlan} submitLabel="Add plan">
          <Field label="Name" name="name" required />
          <Field label="Price" name="priceLabel" required placeholder="$0" />
          <TextArea label="Description" name="description" required rows={3} />
          <TextArea label="Features" name="features" rows={4} hint="One feature per line." />
          <Field label="Sort" name="sortOrder" type="number" defaultValue="0" />
          <Checkbox label="Highlight" name="highlighted" />
        </ActionForm>
      </div>
      <ul className="grid gap-4">
        {plans.map((plan) => (
          <li key={plan.id} className="card">
            <h2 className="text-2xl">{plan.name}</h2>
            <form action={updatePlan} className="mt-3 grid gap-3">
              <input type="hidden" name="id" value={plan.id} />
              <Field label="Price" name="priceLabel" defaultValue={plan.priceLabel} idPrefix={plan.id} />
              <TextArea label="Description" name="description" defaultValue={plan.description} rows={3} idPrefix={plan.id} />
              <TextArea label="Features" name="features" defaultValue={plan.features} rows={4} idPrefix={plan.id} />
              <Checkbox label="Highlight" name="highlighted" defaultChecked={plan.highlighted} />
              <button className="btn btn-ghost w-fit" type="submit">
                Update
              </button>
            </form>
            <form action={deletePlan} className="mt-2">
              <input type="hidden" name="id" value={plan.id} />
              <ConfirmSubmit label="Delete" message="Delete this plan?" />
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
