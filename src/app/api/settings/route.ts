import { settingsSchema } from "@/features/settings/settings.validation";
import { handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function GET() {
  try {
    const user = await requireUser();
    const settings = await prisma.settings.findUnique({ where: { userId: user.id } });
    return ok(settings);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const input = settingsSchema.parse(await request.json());
    const existing = await prisma.settings.findUnique({ where: { userId: user.id } });
    const data = {
      ...input,
      senderEmail: input.senderEmail || null,
      smtpHost: input.smtpHost || null,
      smtpPort: input.smtpPort || null,
      smtpUser: input.smtpUser || null,
      smtpPassword: input.smtpPassword || null,
      linkedin: input.linkedin || null,
      github: input.github || null,
      portfolio: input.portfolio || null,
      defaultResumeId: input.defaultResumeId || null,
      defaultTemplateId: input.defaultTemplateId || null
    };
    const settings = existing
      ? await prisma.settings.update({ where: { id: existing.id }, data })
      : await prisma.settings.create({ data: { ...data, userId: user.id } });
    return ok(settings);
  } catch (error) {
    return handleRouteError(error);
  }
}
