import { applicationSchema } from "@/features/applications/applications.validation";
import { sendJobEmail } from "@/features/emails/email.service";
import { renderTemplate } from "@/features/templates/template-renderer";
import { handleRouteError, fail, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = applicationSchema.parse(await request.json());

    const [template, resume, settings, sentStatus] = await Promise.all([
      prisma.emailTemplate.findUnique({ where: { id: input.templateId } }),
      prisma.resume.findUnique({ where: { id: input.resumeId } }),
      prisma.settings.findFirst(),
      prisma.applicationStatus.findUnique({ where: { name: "Sent" } })
    ]);

    if (!template) return fail("Selected template does not exist.", 404);
    if (!resume) return fail("Selected resume does not exist.", 404);
    if (!sentStatus) return fail("Application statuses are not seeded.", 500);

    const subject = renderTemplate(template.subject, { ...input, settings });
    const body = renderTemplate(template.body, { ...input, settings });

    await sendJobEmail({
      to: input.hrEmail,
      subject,
      body,
      resume
    });

    const application = await prisma.application.create({
      data: {
        companyName: input.companyName,
        jobRole: input.jobRole,
        recruiterName: input.recruiterName || null,
        hrEmail: input.hrEmail,
        jobUrl: input.jobUrl || null,
        resumeId: resume.id,
        templateId: template.id,
        statusId: sentStatus.id,
        emailSubject: subject,
        emailBody: body,
        sentAt: new Date()
      },
      include: { resume: true, template: true, status: true }
    });

    return ok(application, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
