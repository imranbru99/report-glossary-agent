import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">Privacy</p>
      <h1 className="mt-4 text-5xl">What is stored, and who can open it.</h1>
      <p>
        An account stores your name, email, a password hash, a short bio, a timezone, and whether you want desk
        notices. A report stores the title, the kind you chose, the original paste, the explained text, the matched
        words, and the leftovers. Contact messages store the form fields.
      </p>
      <p>
        You can read your own reports. Staff and admins with reports.read can open every paste in the office. That is
        a real exposure. Do not paste a report you are not allowed to place in this database.
      </p>
      <p>
        The database is a SQLite file on the machine running the app. Plain Report does not send the paste to an
        outside model. There is no image store for scans. Session cookies are httpOnly.
      </p>
      <p>
        This is not a medical-record system and it is not an emergency service. If you need care, contact a clinician
        or local emergency number. You may ask an admin to delete your account. Staff cannot delete users.
      </p>
    </article>
  );
}
