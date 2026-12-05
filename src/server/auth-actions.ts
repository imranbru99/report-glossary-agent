"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { audit } from "@/lib/audit";
import type { FormState } from "@/lib/forms";
import { clearSessionCookie, setSessionCookie, signSession } from "@/lib/session";
import { getActor } from "@/lib/actor";
import { clip, isEmail, str } from "@/lib/text";
import { noticeRedirect, safeInternalPath } from "@/lib/http";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const next = safeInternalPath(str(formData, "next"), "");
  if (!isEmail(email) || !password) return { error: "Enter the email and password for your desk." };

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !(await compare(password, user.passwordHash))) {
    return { error: "Email or password does not match." };
  }

  await setSessionCookie(
    await signSession({ sub: user.id, email: user.email, role: user.role.name, name: user.name }),
  );
  await audit(user.id, "login", "User", user.id);

  const actorPerms = await prisma.rolePermission.findMany({
    where: { roleId: user.roleId },
    include: { permission: true },
  });
  const keys = new Set(actorPerms.map((row) => row.permission.key));
  let destination = keys.has("admin.access") ? "/admin" : "/desk";
  if (next.startsWith("/desk")) destination = next;
  if (next.startsWith("/admin") && keys.has("admin.access")) destination = next;
  redirect(destination);
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  if (name.length < 2) return { error: "Enter the name that should appear on reports you paste." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use at least 8 characters." };

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists." };
  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { error: "The desk is not ready for new accounts yet." };

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hash(password, 10), roleId: role.id },
  });
  await setSessionCookie(await signSession({ sub: user.id, email: user.email, role: "USER", name: user.name }));
  await audit(user.id, "register", "User", user.id);
  redirect("/desk");
}

export async function logout() {
  const actor = await getActor();
  if (actor) await audit(actor.id, "logout", "User", actor.id);
  await clearSessionCookie();
  redirect("/");
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await getActor();
  if (!actor) return { error: "Sign in again to update your profile." };
  const name = clip(str(formData, "name"), 80);
  const bio = clip(str(formData, "bio"), 500);
  const timezone = clip(str(formData, "timezone"), 80);
  if (name.length < 2) return { error: "Enter your name." };
  if (!timezone) return { error: "Choose a timezone." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { name, bio, timezone, digestEnabled: formData.get("digestEnabled") === "on" },
  });
  await setSessionCookie(
    await signSession({ sub: actor.id, email: actor.email, role: actor.roleName, name }),
  );
  await audit(actor.id, "update", "User", actor.id, "profile");
  redirect("/desk/profile?notice=Profile%20saved");
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await getActor();
  if (!actor) return { error: "Sign in again to change your password." };
  const current = str(formData, "current");
  const next = str(formData, "next");
  if (next.length < 8) return { error: "Use at least 8 characters for the new password." };
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user || !(await compare(current, user.passwordHash))) return { error: "The current password does not match." };
  await prisma.user.update({ where: { id: actor.id }, data: { passwordHash: await hash(next, 10) } });
  await audit(actor.id, "update", "User", actor.id, "password");
  redirect("/desk/profile?notice=Password%20updated");
}

export async function updateNotices(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await getActor();
  if (!actor) return { error: "Sign in again to change notices." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { digestEnabled: formData.get("digestEnabled") === "on" },
  });
  await audit(actor.id, "update", "User", actor.id, "notices");
  noticeRedirect("/desk/settings", "Notice preference saved.");
}
