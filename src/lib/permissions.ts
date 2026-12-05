export const PERMISSIONS = [
  { key: "desk.access", description: "Open the reading desk and paste your own reports" },
  { key: "admin.access", description: "Open the reading office" },
  { key: "reports.read", description: "Read every pasted report" },
  { key: "reports.write", description: "Paste a report and ask EXPLAIN_REPORT to run" },
  { key: "reports.delete", description: "Delete pasted reports" },
  { key: "terms.read", description: "Read glossary words and their plain definitions" },
  { key: "terms.write", description: "Create and edit glossary words" },
  { key: "terms.delete", description: "Delete glossary words" },
  { key: "users.read", description: "Read user accounts" },
  { key: "users.write", description: "Create and edit user accounts" },
  { key: "users.delete", description: "Delete user accounts" },
  { key: "roles.read", description: "Read roles and permissions" },
  { key: "roles.write", description: "Create and edit roles" },
  { key: "settings.write", description: "Edit workspace settings, including glossaryEnabled" },
  { key: "jobs.read", description: "Read the job queue" },
  { key: "jobs.run", description: "Enqueue and run EXPLAIN_REPORT jobs" },
  { key: "blog.write", description: "Edit reading-room notes" },
  { key: "audit.read", description: "Read the audit log" },
  { key: "audit.write", description: "Remove audit entries" },
  { key: "notifications.write", description: "Send notifications" },
  { key: "export.reports", description: "Export pasted reports as CSV" },
  { key: "export.terms", description: "Export glossary terms as CSV" },
  { key: "media.write", description: "Edit media records" },
  { key: "testimonials.write", description: "Edit testimonials" },
  { key: "pricing.write", description: "Edit pricing plans" },
  { key: "contacts.read", description: "Read contact messages" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

const ALL = PERMISSIONS.map((item) => item.key);

export const ROLE_GRANTS: Record<"ADMIN" | "STAFF" | "USER", PermissionKey[]> = {
  ADMIN: ALL,
  STAFF: ALL.filter((key) => key !== "roles.write" && key !== "users.delete"),
  USER: ["desk.access", "reports.write", "terms.read"],
};

export const SYSTEM_ROLES = ["ADMIN", "STAFF", "USER"] as const;

export function isSystemRole(name: string) {
  return (SYSTEM_ROLES as readonly string[]).includes(name);
}
