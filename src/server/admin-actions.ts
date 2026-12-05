"use server";

import { hash } from "bcryptjs";
import { audit } from "@/lib/audit";
import { hasPermission, requireActor, requirePermission } from "@/lib/actor";
import { isUniqueConflict } from "@/lib/errors";
import type { FormState } from "@/lib/forms";
import { normalizeWord, plainTextIsSafe, wordIsStorable } from "@/lib/glossary";
import { errorRedirect, noticeRedirect } from "@/lib/http";
import { enqueueExplainReport, processPendingJobs, runJob } from "@/lib/jobs";
import { PERMISSIONS, isSystemRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PROTECTED_SETTINGS } from "@/lib/settings";
import { CONTACT_STATUSES } from "@/lib/site";
import { clip, isEmail, roleNameOf, settingKeyOf, slugify, str } from "@/lib/text";

const KNOWN_PERMISSIONS = new Set<string>(PERMISSIONS.map((item) => item.key));

function selectedPermissions(formData: FormData) {
  return formData
    .getAll("permissions")
    .filter((value): value is string => typeof value === "string" && KNOWN_PERMISSIONS.has(value));
}

export async function createTerm(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("terms.write", "/admin/terms");
  const word = normalizeWord(str(formData, "word"));
  const plain = clip(str(formData, "plain"), 400);
  const note = clip(str(formData, "note"), 400);
  if (!wordIsStorable(word)) {
    return { error: "Use a glossary word of at least 3 letters. Skip tiny words such as and or the." };
  }
  if (plain.length < 8) return { error: "Write a plain definition of at least a short sentence." };
  if (!plainTextIsSafe(plain)) {
    return { error: "Definitions cannot say whether a finding is cancer, and they cannot offer a second opinion." };
  }
  try {
    const term = await prisma.term.create({
      data: { word, plain, note, active: formData.get("active") === "on" },
    });
    await audit(actor.id, "create", "Term", term.id, word);
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That word is already in the glossary." };
    throw error;
  }
  noticeRedirect("/admin/terms", "Glossary word saved.");
}

export async function updateTerm(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("terms.write", "/admin/terms");
  const id = str(formData, "id");
  const word = normalizeWord(str(formData, "word"));
  const plain = clip(str(formData, "plain"), 400);
  const note = clip(str(formData, "note"), 400);
  if (!wordIsStorable(word)) return { error: "Use a storable glossary word." };
  if (plain.length < 8) return { error: "Write a plain definition of at least a short sentence." };
  if (!plainTextIsSafe(plain)) {
    return { error: "Definitions cannot say whether a finding is cancer, and they cannot offer a second opinion." };
  }
  try {
    await prisma.term.update({
      where: { id },
      data: { word, plain, note, active: formData.get("active") === "on" },
    });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That word is already in the glossary." };
    throw error;
  }
  await audit(actor.id, "update", "Term", id, word);
  noticeRedirect(`/admin/terms/${id}`, "Glossary word updated.");
}

export async function deleteTerm(formData: FormData) {
  const actor = await requirePermission("terms.delete", "/admin/terms");
  const id = str(formData, "id");
  const term = await prisma.term.findUnique({ where: { id } });
  if (!term) errorRedirect("/admin/terms", "That word is already gone.");
  await prisma.term.delete({ where: { id } });
  await audit(actor.id, "delete", "Term", id, term.word);
  noticeRedirect("/admin/terms", "Glossary word removed. Past reports keep the text they already stored.");
}

export async function deleteReport(formData: FormData) {
  const actor = await requirePermission("reports.delete", "/admin/reports");
  const id = str(formData, "id");
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) errorRedirect("/admin/reports", "That report is already gone.");
  await prisma.report.delete({ where: { id } });
  await audit(actor.id, "delete", "Report", id, report.title);
  noticeRedirect("/admin/reports", "Report removed.");
}

export async function requeueReport(formData: FormData) {
  const actor = await requirePermission("jobs.run", "/admin/reports");
  const id = str(formData, "id");
  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) errorRedirect("/admin/reports", "That report is already gone.");
  await prisma.report.update({
    where: { id },
    data: { status: "QUEUED", explained: "", matched: "", untouched: "" },
  });
  const job = await enqueueExplainReport(id, actor.id);
  const result = await runJob(job.id);
  await audit(actor.id, "requeue", "Report", id, report.title);
  if (!result.ok) errorRedirect(`/admin/reports/${id}`, result.message);
  noticeRedirect(`/admin/reports/${id}`, "EXPLAIN_REPORT finished. This is not a diagnosis.");
}

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write", "/admin/users");
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const bio = clip(str(formData, "bio"), 500);
  const timezone = clip(str(formData, "timezone"), 80) || "UTC";
  if (name.length < 2) return { error: "Enter a name." };
  if (!isEmail(email)) return { error: "Enter a valid email." };
  if (password.length < 8) return { error: "Use at least 8 characters." };

  let roleId = str(formData, "roleId");
  if (!hasPermission(actor, "roles.write")) {
    const reader = await prisma.role.findUnique({ where: { name: "USER" } });
    if (!reader) return { error: "The reader role is missing." };
    roleId = reader.id;
  }
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await hash(password, 10),
        bio,
        timezone,
        digestEnabled: formData.get("digestEnabled") === "on",
        roleId: role.id,
      },
    });
    await audit(actor.id, "create", "User", user.id, email);
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That email is already in use." };
    throw error;
  }
  noticeRedirect("/admin/users", "Account created.");
}

export async function updateUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write", "/admin/users");
  const id = str(formData, "id");
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) return { error: "That account is gone." };
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  const bio = clip(str(formData, "bio"), 500);
  const timezone = clip(str(formData, "timezone"), 80) || existing.timezone;
  if (name.length < 2) return { error: "Enter a name." };
  if (!isEmail(email)) return { error: "Enter a valid email." };
  if (password && password.length < 8) return { error: "Use at least 8 characters, or leave the password blank." };

  let roleId = existing.roleId;
  if (hasPermission(actor, "roles.write")) {
    const requested = str(formData, "roleId");
    if (requested) {
      const role = await prisma.role.findUnique({ where: { id: requested } });
      if (!role) return { error: "Choose a role." };
      if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
        const others = await prisma.user.count({ where: { role: { name: "ADMIN" }, NOT: { id } } });
        if (others === 0) return { error: "Keep at least one admin." };
      }
      roleId = role.id;
    }
  }

  try {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        bio,
        timezone,
        roleId,
        digestEnabled: formData.get("digestEnabled") === "on",
        ...(password ? { passwordHash: await hash(password, 10) } : {}),
      },
    });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That email is already in use." };
    throw error;
  }
  await audit(actor.id, "update", "User", id, email);
  noticeRedirect(`/admin/users/${id}`, "Account saved.");
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.delete", "/admin/users");
  const id = str(formData, "id");
  if (id === actor.id) errorRedirect(`/admin/users/${id}`, "You cannot delete the account you are using.");
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) errorRedirect("/admin/users", "That account is already gone.");
  if (user.role.name === "ADMIN") {
    const others = await prisma.user.count({ where: { role: { name: "ADMIN" }, NOT: { id } } });
    if (others === 0) errorRedirect(`/admin/users/${id}`, "Keep at least one admin.");
  }
  await prisma.user.delete({ where: { id } });
  await audit(actor.id, "delete", "User", id, user.email);
  noticeRedirect("/admin/users", "Account deleted. Pasted reports stay, without that name.");
}

export async function createRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("roles.write", "/admin/roles");
  const name = roleNameOf(str(formData, "name"));
  const description = clip(str(formData, "description"), 300);
  const keys = selectedPermissions(formData);
  if (name.length < 2) return { error: "Name the role with letters or digits." };
  if (keys.length === 0) return { error: "Choose at least one permission." };
  try {
    const role = await prisma.role.create({ data: { name, description } });
    const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    });
    await audit(actor.id, "create", "Role", role.id, name);
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That role name already exists." };
    throw error;
  }
  noticeRedirect("/admin/roles", "Role created.");
}

export async function updateRole(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("roles.write", "/admin/roles");
  const id = str(formData, "id");
  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) return { error: "That role is gone." };
  const description = clip(str(formData, "description"), 300);
  const keys = selectedPermissions(formData);
  if (keys.length === 0) return { error: "Choose at least one permission." };
  const name = isSystemRole(existing.name) ? existing.name : roleNameOf(str(formData, "name"));
  if (!isSystemRole(existing.name) && name.length < 2) return { error: "Name the role with letters or digits." };
  if (existing.name === "ADMIN" && !keys.includes("roles.write")) {
    return { error: "The admin role has to keep roles.write." };
  }
  if (existing.name === "ADMIN" && !keys.includes("users.delete")) {
    return { error: "The admin role has to keep users.delete." };
  }
  try {
    await prisma.role.update({ where: { id }, data: { name, description } });
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });
    const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That role name already exists." };
    throw error;
  }
  await audit(actor.id, "update", "Role", id, name);
  noticeRedirect(`/admin/roles/${id}`, "Role saved.");
}

export async function deleteRole(formData: FormData) {
  const actor = await requirePermission("roles.write", "/admin/roles");
  const id = str(formData, "id");
  const role = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { users: true } } } });
  if (!role) errorRedirect("/admin/roles", "That role is already gone.");
  if (isSystemRole(role.name)) errorRedirect(`/admin/roles/${id}`, "System roles stay in place.");
  if (role._count.users > 0) errorRedirect(`/admin/roles/${id}`, "Move people off this role before deleting it.");
  await prisma.role.delete({ where: { id } });
  await audit(actor.id, "delete", "Role", id, role.name);
  noticeRedirect("/admin/roles", "Role removed.");
}

export async function saveSetting(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("settings.write", "/admin/settings");
  const key = settingKeyOf(str(formData, "key"));
  const value = clip(str(formData, "value"), 500);
  if (!key) return { error: "Use a setting key that starts with a letter." };
  if (!value) return { error: "Enter a value." };
  await prisma.setting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
  await audit(actor.id, "update", "Setting", key, key);
  noticeRedirect("/admin/settings", "Setting saved.");
}

export async function deleteSetting(formData: FormData) {
  const actor = await requirePermission("settings.write", "/admin/settings");
  const key = str(formData, "key");
  if ((PROTECTED_SETTINGS as readonly string[]).includes(key)) {
    errorRedirect("/admin/settings", "That setting stays. Edit the value instead of deleting it.");
  }
  await prisma.setting.deleteMany({ where: { key } });
  await audit(actor.id, "delete", "Setting", key, key);
  noticeRedirect("/admin/settings", "Setting removed.");
}

export async function sendNotification(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("notifications.write", "/admin/notifications");
  const userId = str(formData, "userId");
  const title = clip(str(formData, "title"), 140);
  const body = clip(str(formData, "body"), 1000);
  if (!userId) return { error: "Choose a person." };
  if (title.length < 2 || body.length < 2) return { error: "Write a title and a short notice." };
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "That person is not on the desk." };
  await prisma.notification.create({ data: { userId, title, body } });
  await audit(actor.id, "create", "Notification", userId, title);
  noticeRedirect("/admin/notifications", "Notice sent.");
}

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write", "/admin/blog");
  const title = clip(str(formData, "title"), 160);
  const excerpt = clip(str(formData, "excerpt"), 300);
  const content = clip(str(formData, "content"), 12000);
  const published = formData.get("published") === "on";
  if (title.length < 3) return { error: "Add a title." };
  if (excerpt.length < 12) return { error: "Add a short excerpt." };
  if (content.length < 40) return { error: "Write the note." };
  let slug = slugify(title);
  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString(36)}`.slice(0, 80);
  const post = await prisma.blogPost.create({
    data: {
      slug,
      title,
      excerpt,
      content,
      published,
      publishedAt: published ? new Date() : null,
      authorId: actor.id,
    },
  });
  await audit(actor.id, "create", "BlogPost", post.id, slug);
  noticeRedirect(`/admin/blog/${post.id}`, "Note saved.");
}

export async function updatePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write", "/admin/blog");
  const id = str(formData, "id");
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) return { error: "That note is gone." };
  const title = clip(str(formData, "title"), 160);
  const excerpt = clip(str(formData, "excerpt"), 300);
  const content = clip(str(formData, "content"), 12000);
  const published = formData.get("published") === "on";
  const slugInput = slugify(str(formData, "slug") || title);
  if (title.length < 3 || excerpt.length < 12 || content.length < 40) {
    return { error: "Title, excerpt, and note all need real text." };
  }
  try {
    await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        slug: slugInput,
        published,
        publishedAt: published ? existing.publishedAt ?? new Date() : null,
      },
    });
  } catch (error) {
    if (isUniqueConflict(error)) return { error: "That address is already used." };
    throw error;
  }
  await audit(actor.id, "update", "BlogPost", id, slugInput);
  noticeRedirect(`/admin/blog/${id}`, "Note updated.");
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write", "/admin/blog");
  const id = str(formData, "id");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) errorRedirect("/admin/blog", "That note is already gone.");
  await prisma.blogPost.delete({ where: { id } });
  await audit(actor.id, "delete", "BlogPost", id, post.slug);
  noticeRedirect("/admin/blog", "Note removed.");
}

export async function updateContact(formData: FormData) {
  const actor = await requirePermission("contacts.read", "/admin/contacts");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!(CONTACT_STATUSES as readonly string[]).includes(status)) {
    errorRedirect("/admin/contacts", "Choose a known status.");
  }
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  await audit(actor.id, "update", "ContactMessage", id, status);
  noticeRedirect("/admin/contacts", "Message status saved.");
}

export async function deleteContact(formData: FormData) {
  const actor = await requirePermission("contacts.read", "/admin/contacts");
  const id = str(formData, "id");
  await prisma.contactMessage.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "ContactMessage", id);
  noticeRedirect("/admin/contacts", "Message removed.");
}

export async function createTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("testimonials.write", "/admin/testimonials");
  const name = clip(str(formData, "name"), 80);
  const role = clip(str(formData, "role"), 80);
  const quote = clip(str(formData, "quote"), 600);
  if (name.length < 2 || role.length < 2 || quote.length < 12) {
    return { error: "Name, role, and quote all need real text." };
  }
  const row = await prisma.testimonial.create({
    data: { name, role, quote, published: formData.get("published") === "on" },
  });
  await audit(actor.id, "create", "Testimonial", row.id, name);
  noticeRedirect("/admin/testimonials", "Testimonial saved.");
}

export async function updateTestimonial(formData: FormData) {
  const actor = await requirePermission("testimonials.write", "/admin/testimonials");
  const id = str(formData, "id");
  const quote = clip(str(formData, "quote"), 600);
  if (quote.length < 12) errorRedirect("/admin/testimonials", "The quote is too short.");
  await prisma.testimonial.update({
    where: { id },
    data: { quote, published: formData.get("published") === "on" },
  });
  await audit(actor.id, "update", "Testimonial", id);
  noticeRedirect("/admin/testimonials", "Testimonial updated.");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("testimonials.write", "/admin/testimonials");
  const id = str(formData, "id");
  await prisma.testimonial.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "Testimonial", id);
  noticeRedirect("/admin/testimonials", "Testimonial removed.");
}

export async function createPlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("pricing.write", "/admin/pricing");
  const name = clip(str(formData, "name"), 80);
  const priceLabel = clip(str(formData, "priceLabel"), 40);
  const description = clip(str(formData, "description"), 400);
  const features = clip(str(formData, "features"), 1200);
  const sortOrder = Number(str(formData, "sortOrder") || "0");
  if (name.length < 2 || priceLabel.length < 1 || description.length < 8) {
    return { error: "Name, price, and description are required." };
  }
  const plan = await prisma.pricingPlan.create({
    data: {
      name,
      priceLabel,
      description,
      features,
      highlighted: formData.get("highlighted") === "on",
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
    },
  });
  await audit(actor.id, "create", "PricingPlan", plan.id, name);
  noticeRedirect("/admin/pricing", "Plan saved.");
}

export async function updatePlan(formData: FormData) {
  const actor = await requirePermission("pricing.write", "/admin/pricing");
  const id = str(formData, "id");
  const priceLabel = clip(str(formData, "priceLabel"), 40);
  const description = clip(str(formData, "description"), 400);
  const features = clip(str(formData, "features"), 1200);
  if (!priceLabel || description.length < 8) errorRedirect("/admin/pricing", "Price and description are required.");
  await prisma.pricingPlan.update({
    where: { id },
    data: {
      priceLabel,
      description,
      features,
      highlighted: formData.get("highlighted") === "on",
    },
  });
  await audit(actor.id, "update", "PricingPlan", id);
  noticeRedirect("/admin/pricing", "Plan updated.");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("pricing.write", "/admin/pricing");
  const id = str(formData, "id");
  await prisma.pricingPlan.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "PricingPlan", id);
  noticeRedirect("/admin/pricing", "Plan removed.");
}

export async function createMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("media.write", "/admin/media");
  const filename = clip(str(formData, "filename"), 120);
  const mimeType = clip(str(formData, "mimeType"), 80);
  const url = clip(str(formData, "url"), 240);
  const alt = clip(str(formData, "alt"), 200);
  if (!filename || !mimeType || !url.startsWith("/")) {
    return { error: "Filename, type, and a site path that starts with / are required. Images of reports are not accepted." };
  }
  const asset = await prisma.mediaAsset.create({
    data: { filename, mimeType, url, alt, userId: actor.id },
  });
  await audit(actor.id, "create", "MediaAsset", asset.id, filename);
  noticeRedirect("/admin/media", "Media record saved. It is a site asset, not a scan.");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("media.write", "/admin/media");
  const id = str(formData, "id");
  await prisma.mediaAsset.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "MediaAsset", id);
  noticeRedirect("/admin/media", "Media record removed.");
}

export async function deleteAudit(formData: FormData) {
  const actor = await requirePermission("audit.write", "/admin/audit");
  const id = str(formData, "id");
  await prisma.auditLog.deleteMany({ where: { id } });
  await audit(actor.id, "delete", "AuditLog", id);
  noticeRedirect("/admin/audit", "Audit row removed.");
}

export async function runPendingJobsAction() {
  const actor = await requirePermission("jobs.run", "/admin/jobs");
  const result = await processPendingJobs();
  await audit(actor.id, "run", "Job", null, `${result.done} done, ${result.failed} failed`);
  noticeRedirect("/admin/jobs", `Ran ${result.processed} pending job(s): ${result.done} done, ${result.failed} failed.`);
}

export async function runOneJob(formData: FormData) {
  const actor = await requirePermission("jobs.run", "/admin/jobs");
  const id = str(formData, "id");
  const result = await runJob(id);
  await audit(actor.id, "run", "Job", id, result.ok ? "done" : result.message);
  if (!result.ok) errorRedirect("/admin/jobs", result.message);
  noticeRedirect("/admin/jobs", "Job finished.");
}

export async function retryJob(formData: FormData) {
  await requireActor();
  const id = str(formData, "id");
  await prisma.job.update({ where: { id }, data: { status: "PENDING", lastError: "" } });
  await runOneJob(formData);
}
