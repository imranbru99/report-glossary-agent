export const siteName = "Plain Report";

export const siteDescription =
  "Plain Report replaces glossary words in a radiology or lab report you already have with plain-language definitions stored in the database. Unmatched words stay as written. This is not a diagnosis.";

export const DISCLAIMER =
  "This is not a diagnosis. Plain Report does not read images, does not give a second opinion, and does not say whether a finding is cancer. Words that are not in the glossary stay as written.";

export const JOB_EXPLAIN = "EXPLAIN_REPORT";

export const REPORT_KINDS = ["RADIOLOGY", "LAB", "OTHER"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

export const KIND_LABEL: Record<ReportKind, string> = {
  RADIOLOGY: "Radiology report",
  LAB: "Lab report",
  OTHER: "Other typed note",
};

export function kindLabel(kind: string) {
  if (kind === "RADIOLOGY" || kind === "LAB" || kind === "OTHER") return KIND_LABEL[kind];
  return kind;
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3340";
}

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
] as const;

export const CONTACT_STATUSES = ["NEW", "READ", "CLOSED"] as const;

export const PUBLIC_LINKS = [
  { href: "/method", label: "Method" },
  { href: "/limits", label: "Limits" },
  { href: "/glossary", label: "Glossary" },
  { href: "/pricing", label: "Plans" },
  { href: "/blog", label: "Notes" },
  { href: "/contact", label: "Contact" },
] as const;
