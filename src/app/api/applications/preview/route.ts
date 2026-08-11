import { applicationSchema } from "@/features/applications/applications.validation";
import { renderTemplate } from "@/features/templates/template-renderer";
import { handleRouteError, fail, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const input = applicationSchema.parse(await request.json());

    const [template, resume, settings] = await Promise.all([
      prisma.emailTemplate.findFirst({ where: { id: input.templateId, userId: user.id } }),
      prisma.resume.findFirst({ where: { id: input.resumeId, userId: user.id } }),
      prisma.settings.findUnique({ where: { userId: user.id } })
    ]);

    if (!template) return fail("Selected template does not exist.", 404);
    if (!resume) return fail("Selected resume does not exist.", 404);

    const subjectTemplate = input.customSubject?.trim() || template.subject;
    const bodyTemplate = input.customBody?.trim() || template.body;

    return ok({
      subject: renderTemplate(subjectTemplate, { ...input, settings }),
      body: renderTemplate(bodyTemplate, { ...input, settings }),
      resumeName: resume.name
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
