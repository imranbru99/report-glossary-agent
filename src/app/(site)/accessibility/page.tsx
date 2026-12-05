import type { Metadata } from "next";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="prose-sheet max-w-3xl">
      <p className="stamp">Accessibility</p>
      <h1 className="mt-4 text-5xl">A cool gray sheet with a blue edge.</h1>
      <p>
        Body text is dark ink on cool gray in the day theme, and light ink on a deep slate in the night theme. The
        blue is used for the film edge, links, and buttons, and the same facts are also written in words. Matched
        glossary words are listed as text, not only as a color.
      </p>
      <p>
        Pages use a skip link, labeled fields, and visible focus. The day lamp and night lamp control is a button with
        aria-pressed. Tables have headers. The replacement columns use headings, so a screen reader can move between
        the original paste and the glossary column.
      </p>
      <p>
        If a control is hard to use, write to me@imrandev.bd and name the page. Do not include a report image in the
        message.
      </p>
    </article>
  );
}
