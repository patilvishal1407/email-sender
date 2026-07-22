import { settingsSchema } from "@/features/settings/settings.validation";
import { handleRouteError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst();
    return ok(settings);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = settingsSchema.parse(await request.json());
    const existing = await prisma.settings.findFirst();
    const data = {
      ...input,
      senderEmail: input.senderEmail || null,
      linkedin: input.linkedin || null,
      github: input.github || null,
      portfolio: input.portfolio || null,
      defaultResumeId: input.defaultResumeId || null,
      defaultTemplateId: input.defaultTemplateId || null
    };
    const settings = existing
      ? await prisma.settings.update({ where: { id: existing.id }, data })
      : await prisma.settings.create({ data });
    return ok(settings);
  } catch (error) {
    return handleRouteError(error);
  }
}
