import { applicationSchema } from "@/features/applications/applications.validation";
import { renderTemplate } from "@/features/templates/template-renderer";
import { handleRouteError, fail, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = applicationSchema.parse(await request.json());

    const [template, resume, settings] = await Promise.all([
      prisma.emailTemplate.findUnique({ where: { id: input.templateId } }),
      prisma.resume.findUnique({ where: { id: input.resumeId } }),
      prisma.settings.findFirst()
    ]);

    if (!template) return fail("Selected template does not exist.", 404);
    if (!resume) return fail("Selected resume does not exist.", 404);

    return ok({
      subject: renderTemplate(template.subject, { ...input, settings }),
      body: renderTemplate(template.body, { ...input, settings }),
      resumeName: resume.name
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
