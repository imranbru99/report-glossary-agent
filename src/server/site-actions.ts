"use server";

import type { FormState } from "@/lib/forms";
import { noticeRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { clip, isEmail, str } from "@/lib/text";

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = clip(str(formData, "name"), 80);
  const email = str(formData, "email").toLowerCase();
  const subject = clip(str(formData, "subject"), 140);
  const message = clip(str(formData, "message"), 4000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  if (subject.length < 3) return { error: "Add a subject." };
  if (message.length < 12) return { error: "Write a short message so we know what you need." };
  await prisma.contactMessage.create({ data: { name, email, subject, message, status: "NEW" } });
  noticeRedirect("/contact", "Message received. Plain Report will not read an image attachment.");
}
