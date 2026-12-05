import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/ui";
import { one, type SearchParams } from "@/lib/query";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

const accounts = [
  ["Admin", "admin@plainreport.test", "Admin12345!"],
  ["Staff", "staff@plainreport.test", "Staff12345!"],
  ["Reader", "user@plainreport.test", "User12345!"],
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const next = one(query, "next");
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div>
        <p className="stamp">Sign in</p>
        <h1 className="mt-4 text-5xl">Open the reading desk</h1>
        <p className="mt-4 text-muted">
          Readers land on their pastes. Admins and staff land in the office unless they were headed to a specific desk
          page.
        </p>
        <table className="data-table mt-6">
          <thead>
            <tr>
              <th>Role</th>
              <th>Email</th>
              <th>Password</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map(([role, email, password]) => (
              <tr key={email}>
                <td>{role}</td>
                <td>{email}</td>
                <td>{password}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <ActionForm action={login} submitLabel="Sign in" pendingLabel="Signing in…">
          <input type="hidden" name="next" value={next} />
          <Field label="Email" name="email" type="email" required autoComplete="username" />
          <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        </ActionForm>
        <p className="mt-4 text-sm text-muted">
          New here? <Link href="/register">Create a reader account</Link>
        </p>
      </div>
    </div>
  );
}
