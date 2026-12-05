import { prisma } from "./prisma";

export const PROTECTED_SETTINGS = ["glossaryEnabled", "siteName", "supportEmail"] as const;

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function glossaryEnabled() {
  const value = (await getSetting("glossaryEnabled", "true")).trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}
