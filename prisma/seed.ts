import { hash } from "bcryptjs";
import { explainReport, looksLikeImage } from "../src/lib/glossary";
import { writeReportExplanation } from "../src/lib/jobs";
import { PERMISSIONS, ROLE_GRANTS } from "../src/lib/permissions";
import { prisma } from "../src/lib/prisma";
import { SAMPLE_REPORT, SEEDED_TERMS } from "../src/lib/sample";
import { JOB_EXPLAIN } from "../src/lib/site";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

function checkGlossary() {
  const sample = explainReport(SAMPLE_REPORT, SEEDED_TERMS.map((term) => ({ word: term.word, plain: term.plain })));
  for (const term of SEEDED_TERMS) {
    assert(sample.matched.includes(term.word), `Expected ${term.word} to match.`);
    assert(sample.explained.includes(term.plain), `Expected the plain text for ${term.word}.`);
  }
  assert(sample.explained.includes("edematous"), "edematous must stay as written.");
  assert(/\bhypodense\b/i.test(sample.explained), "hypodense must stay as written.");
  assert(sample.untouched.some((word) => word.toLowerCase() === "hypodense"), "hypodense should be listed as untouched.");
  assert(!/\bbenign\b/i.test(sample.explained), "benign should be replaced, not left as a verdict.");
  assert(!/\bcancer\b/i.test(sample.explained), "The sample explanation must not say cancer.");
  assert(!/second opinion/i.test(sample.explained), "The sample explanation must not offer a second opinion.");
  const plural = explainReport("Two nodules remain.", SEEDED_TERMS.map((term) => ({ word: term.word, plain: term.plain })));
  assert(plural.explained === "Two nodules remain.", "A plural must stay when only the singular is stored.");
  assert(looksLikeImage("data:image/png;base64,aaaa"), "Image payloads must be refused.");
  assert(!ROLE_GRANTS.STAFF.includes("roles.write") && !ROLE_GRANTS.STAFF.includes("users.delete"), "Staff cannot edit roles or delete users.");
  assert(SEEDED_TERMS.find((term) => term.word === "benign")?.plain === "a word your clinician must interpret", "benign plain text drifted.");
}

async function wipe() {
  await prisma.job.deleteMany();
  await prisma.report.deleteMany();
  await prisma.term.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();
}

async function main() {
  checkGlossary();
  await wipe();

  const permissionIds = new Map<string, string>();
  for (const permission of PERMISSIONS) {
    const row = await prisma.permission.create({ data: permission });
    permissionIds.set(permission.key, row.id);
  }

  const roleCopy = {
    ADMIN: "Full care of the reading room, including roles and removing accounts.",
    STAFF: "Edits the glossary, the queue, and the public site. Cannot change roles or delete users.",
    USER: "Pastes a report they already have and reads the plain column.",
  } as const;

  const roles = new Map<string, string>();
  for (const name of ["ADMIN", "STAFF", "USER"] as const) {
    const role = await prisma.role.create({ data: { name, description: roleCopy[name] } });
    roles.set(name, role.id);
    await prisma.rolePermission.createMany({
      data: ROLE_GRANTS[name].map((key) => ({
        roleId: role.id,
        permissionId: permissionIds.get(key)!,
      })),
    });
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    hash("Admin12345!", 10),
    hash("Staff12345!", 10),
    hash("User12345!", 10),
  ]);

  const leila = await prisma.user.create({
    data: {
      name: "Leila Hasan",
      email: "admin@plainreport.test",
      passwordHash: adminHash,
      roleId: roles.get("ADMIN")!,
      timezone: "America/Chicago",
      bio: "Keeps the Harbor reading room glossary and the glossaryEnabled flag.",
    },
  });
  await prisma.user.create({
    data: {
      name: "Marcus Adeyemi",
      email: "staff@plainreport.test",
      passwordHash: staffHash,
      roleId: roles.get("STAFF")!,
      timezone: "America/Denver",
      bio: "Edits plain definitions. He cannot change roles or delete users.",
    },
  });
  const priya = await prisma.user.create({
    data: {
      name: "Priya Sen",
      email: "user@plainreport.test",
      passwordHash: userHash,
      roleId: roles.get("USER")!,
      timezone: "Asia/Dhaka",
      bio: "Pastes the typed note from the portal and leaves the pictures there.",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "glossaryEnabled", value: "true" },
      { key: "siteName", value: "Plain Report" },
      { key: "supportEmail", value: "me@imrandev.bd" },
    ],
  });

  for (const term of SEEDED_TERMS) {
    await prisma.term.create({ data: { word: term.word, plain: term.plain, note: term.note, active: true } });
  }

  const explained = await prisma.report.create({
    data: {
      title: "Typed chest note",
      kind: "RADIOLOGY",
      original: SAMPLE_REPORT,
      status: "QUEUED",
      userId: priya.id,
    },
  });
  await writeReportExplanation(explained.id);
  await prisma.job.create({
    data: {
      type: JOB_EXPLAIN,
      payload: JSON.stringify({ reportId: explained.id }),
      status: "DONE",
      attempts: 1,
      userId: priya.id,
      startedAt: new Date(),
      finishedAt: new Date(),
    },
  });

  const waiting = await prisma.report.create({
    data: {
      title: "Lab comment with a leftover word",
      kind: "LAB",
      original:
        "Platelets are adequate. Mild edema was mentioned beside yesterday's typed note. The word hypodense does not belong in this comment and stays as written.",
      status: "QUEUED",
      userId: priya.id,
    },
  });
  await prisma.job.create({
    data: {
      type: JOB_EXPLAIN,
      payload: JSON.stringify({ reportId: waiting.id }),
      status: "PENDING",
      userId: priya.id,
    },
  });

  const posts = [
    {
      slug: "glossary-is-not-a-second-read",
      title: "A glossary is not a second read",
      excerpt: "Plain Report swaps words that are already stored. It does not review the study.",
      content: `People sometimes ask the desk to “take another look.” That is the wrong job. A second read compares images, history, and the wording of the impression. Plain Report never opens an image, and it never argues with the person who wrote the report.

What it can do is smaller. If edema is in the glossary, that word becomes the plain sentence stored beside it. The rest of the line stays. The original paste remains on the left so you can see the swap.

If you need a clinician to reconsider a finding, take the original report back to them. The plain column is a reading aid for stored vocabulary. It is not a diagnosis.`,
    },
    {
      slug: "words-the-glossary-does-not-know",
      title: "Words the glossary does not know",
      excerpt: "An unmatched clinical word stays exactly as it was pasted.",
      content: `The seed includes nodule and does not include nodules. “A nodule” is replaced. “Two nodules remain.” is not. That looks strict until you notice the alternative: inventing a definition for a word the table does not contain.

hypodense is in the sample paste and not in the table, so it survives in the explained column and shows up in the leftover list. The list is a receipt. It is not a set of new definitions.

Editors can add a row later. The plain text has to describe the word without saying whether a finding is cancer and without offering a second opinion. Until that row exists, the word stays as written.`,
    },
    {
      slug: "paste-the-typed-report",
      title: "Paste the typed report",
      excerpt: "Copy the findings or the lab comment. Leave the viewer tab alone.",
      content: `Portals put the scan and the sentences next to each other. Plain Report wants the sentences. A data URL, a DICOM preamble, or a uuencoded blob is rejected on purpose.

Give the paste a title you will recognize later, choose radiology, lab, or other typed note, and submit. EXPLAIN_REPORT runs when glossaryEnabled is true. If an editor turns the flag off during a rewrite, the paste is kept and the job records why it did not swap words.

Read both columns. Then take questions that the glossary did not answer to the clinician who ordered the study.`,
    },
  ];

  for (const post of posts) {
    await prisma.blogPost.create({
      data: {
        ...post,
        published: true,
        publishedAt: new Date("2026-11-02T12:00:00.000Z"),
        authorId: leila.id,
      },
    });
  }

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Farah Qureshi",
        role: "Family caregiver",
        quote: "I paste the portal text after the visit. Edema becomes a sentence I can read aloud. The word benign stays something my sister’s clinician has to interpret.",
        published: true,
      },
      {
        name: "Jonah Ellis",
        role: "Clinic coordinator",
        quote: "Our front desk never interprets the impression. We only keep the glossary rows honest and we do not accept pictures.",
        published: true,
      },
      {
        name: "Helen Park",
        role: "Patient educator",
        quote: "Unmatched words stay on the page. That is the part I trust, because the desk does not guess.",
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Lamp",
        priceLabel: "$0",
        description: "A personal desk for pastes you already have.",
        features: "Paste your own reports\nRead the shared glossary\nIn-app notices",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Room",
        priceLabel: "$24 / month",
        description: "A small staff desk that tends the shared glossary.",
        features: "Staff seats\nGlossary edits\nJob queue\nStill no image reading",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Archive",
        priceLabel: "$70 / month",
        description: "CSV export and the audit log for a practice group that stores pastes here.",
        features: "Report CSV\nGlossary CSV\nAudit log\nSame limits on diagnosis",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Samiha Rahman",
      email: "samiha@example.com",
      subject: "Can the desk read an MRI file?",
      message: "The portal only offered a viewer. I did not paste an image. Please confirm the desk wants the typed impression only.",
      status: "NEW",
    },
  });

  await prisma.mediaAsset.create({
    data: {
      filename: "film-edge.svg",
      mimeType: "image/svg+xml",
      url: "/media/film-edge.svg",
      alt: "Cool gray sheet with a blue film edge",
      userId: leila.id,
    },
  });

  const stored = await prisma.report.findUnique({ where: { id: explained.id } });
  assert(stored?.status === "EXPLAINED", "Seeded report should be explained.");
  assert(Boolean(stored?.explained.includes("a word your clinician must interpret")), "Benign replacement missing on the stored report.");
  const pending = await prisma.job.count({ where: { status: "PENDING", type: JOB_EXPLAIN } });
  assert(pending === 1, "Seed should leave one pending EXPLAIN_REPORT job.");
  console.log("Plain Report seed ready. One report is explained and one EXPLAIN_REPORT job is pending.");
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
