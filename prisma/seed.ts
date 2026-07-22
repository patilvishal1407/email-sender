import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_ROLE_OPTIONS,
  OBSOLETE_TEMPLATE_NAMES,
  ROLE_TEMPLATE_BODY,
  ROLE_TEMPLATE_SUBJECT
} from "../src/features/roles/role-options";

const prisma = new PrismaClient();

const statuses = ["Draft", "Sent", "Interview", "Rejected", "Offer"];

const templates = [
  ...DEFAULT_ROLE_OPTIONS.map((role) => ({
    name: role,
    subject: ROLE_TEMPLATE_SUBJECT,
    body: ROLE_TEMPLATE_BODY
  }))
];

async function main() {
  for (const name of statuses) {
    await prisma.applicationStatus.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  for (const template of templates) {
    const existing = await prisma.emailTemplate.findFirst({ where: { name: template.name } });
    if (!existing) {
      await prisma.emailTemplate.create({ data: template });
    } else {
      await prisma.emailTemplate.update({ where: { id: existing.id }, data: template });
    }
  }

  for (const name of OBSOLETE_TEMPLATE_NAMES) {
    const existing = await prisma.emailTemplate.findFirst({ where: { name } });
    if (!existing) continue;

    const replacement = await prisma.emailTemplate.findFirst({ where: { name: "Full Stack Developer" } });
    if (replacement) {
      await prisma.application.updateMany({
        where: { templateId: existing.id },
        data: { templateId: replacement.id }
      });
      await prisma.emailTemplate.delete({ where: { id: existing.id } });
    }
  }

  const settings = await prisma.settings.findFirst();
  const vishalSettings = {
    senderName: "Vishal Patil",
    senderEmail: "patilvishalvenkatrao@gmail.com",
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
      data: vishalSettings
    });
  } else {
    await prisma.settings.update({
      where: { id: settings.id },
      data: vishalSettings
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
