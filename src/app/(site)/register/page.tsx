import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/ui";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Create a desk" };

export default function RegisterPage() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div>
        <p className="stamp">Join</p>
        <h1 className="mt-4 text-5xl">A reader account pastes reports. It does not edit the glossary.</h1>
        <p className="mt-4 text-muted">
          New accounts receive the USER role. You can paste text you already have, read the plain column, and browse
          the stored words. An admin assigns staff access separately.
        </p>
      </div>
      <div className="card">
        <ActionForm action={register} submitLabel="Create account" pendingLabel="Creating…">
          <Field label="Name" name="name" required autoComplete="name" />
          <Field label="Email" name="email" type="email" required autoComplete="email" />
          <Field label="Password" name="password" type="password" required autoComplete="new-password" hint="At least 8 characters." />
        </ActionForm>
        <p className="mt-4 text-sm text-muted">
          Already registered? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
