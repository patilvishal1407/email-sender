import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_ROLE_OPTIONS,
  OBSOLETE_TEMPLATE_NAMES,
  ROLE_TEMPLATE_BODY,
  ROLE_TEMPLATE_SUBJECT
} from "../src/features/roles/role-options";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const statuses = ["Draft", "Sent", "Interview", "Rejected", "Offer"];
const adminEmail = "patilvishalvenkatrao@gmail.com";
const adminPassword = "Admin@12345";

const templates = [
  ...DEFAULT_ROLE_OPTIONS.map((role) => ({
    name: role,
    subject: ROLE_TEMPLATE_SUBJECT,
    body: ROLE_TEMPLATE_BODY
  }))
];

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Vishal Patil",
      role: "ADMIN",
      status: "ACTIVE",
      passwordHash: hashPassword(adminPassword)
    },
    create: {
      name: "Vishal Patil",
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
      status: "ACTIVE"
    }
  });

  await prisma.resume.updateMany({ where: { userId: admin.id }, data: { userId: admin.id } });
  await prisma.emailTemplate.updateMany({ where: { userId: admin.id }, data: { userId: admin.id } });
  await prisma.application.updateMany({ where: { userId: admin.id }, data: { userId: admin.id } });
  await prisma.settings.updateMany({ where: { userId: admin.id }, data: { userId: admin.id } });

  for (const name of statuses) {
    await prisma.applicationStatus.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  for (const template of templates) {
    const existing = await prisma.emailTemplate.findFirst({ where: { userId: admin.id, name: template.name } });
    if (!existing) {
      await prisma.emailTemplate.create({ data: { ...template, userId: admin.id } });
    }
  }

  for (const name of OBSOLETE_TEMPLATE_NAMES) {
    const existing = await prisma.emailTemplate.findFirst({ where: { userId: admin.id, name } });
    if (!existing) continue;

    const replacement = await prisma.emailTemplate.findFirst({ where: { userId: admin.id, name: "Full Stack Developer" } });
    if (replacement) {
      await prisma.application.updateMany({
        where: { templateId: existing.id },
        data: { templateId: replacement.id }
      });
      await prisma.emailTemplate.delete({ where: { id: existing.id } });
    }
  }

  const settings = await prisma.settings.findUnique({ where: { userId: admin.id } });
  const vishalSettings = {
    senderName: "Vishal Patil",
    senderEmail: adminEmail,
    phone: "+91-7264850485",
    linkedin: "https://www.linkedin.com/in/vishal1407",
    github: "https://github.com/patilvishal1407",
    signature: `Best Regards,
{{senderName}}
Phone: {{phone}}
Email: {{senderEmail}}
LinkedIn: {{linkedin}}
GitHub: {{github}}`
  };

  if (!settings) {
    await prisma.settings.create({
      data: { ...vishalSettings, userId: admin.id }
    });
  }

  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
