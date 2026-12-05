import type { Metadata } from "next";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">Security</p>
      <h1 className="mt-4 text-5xl">Sessions, roles, and the two staff locks.</h1>
      <p>
        Passwords are hashed with bcrypt. Sessions are httpOnly JWTs signed with jose and stored as
        plainreport_session. Middleware sends anonymous visitors from /desk and /admin to the sign-in page.
      </p>
      <p>
        Permissions live in the database. ADMIN has every key. STAFF has the same set except roles.write and
        users.delete. Those two keys are checked again in the server actions, so a hidden form cannot bypass the
        screen. USER can open the desk, paste a report, and read the glossary.
      </p>
      <p>
        Readers see only their own reports on the desk. CSV export of reports requires export.reports. The file is
        the stored text, so treat it like the paste itself. Report images are not accepted, which also means there is
        no image parser to harden.
      </p>
      <p>Report a problem to me@imrandev.bd.</p>
    </article>
  );
}
