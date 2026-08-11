import { applicationSchema } from "@/features/applications/applications.validation";
import { sendJobEmail } from "@/features/emails/email.service";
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

    const [template, resume, settings, sentStatus] = await Promise.all([
      prisma.emailTemplate.findFirst({ where: { id: input.templateId, userId: user.id } }),
      prisma.resume.findFirst({ where: { id: input.resumeId, userId: user.id } }),
      prisma.settings.findUnique({ where: { userId: user.id } }),
      prisma.applicationStatus.findUnique({ where: { name: "Sent" } })
    ]);

    if (!template) return fail("Selected template does not exist.", 404);
    if (!resume) return fail("Selected resume does not exist.", 404);
    if (!settings) return fail("Add sender and SMTP settings before sending email.", 422);
    if (!sentStatus) return fail("Application statuses are not seeded.", 500);

    const subjectTemplate = input.customSubject?.trim() || template.subject;
    const bodyTemplate = input.customBody?.trim() || template.body;
    const subject = renderTemplate(subjectTemplate, { ...input, settings });
    const body = renderTemplate(bodyTemplate, { ...input, settings });

    await sendJobEmail({
      to: input.hrEmail,
      subject,
      body,
      resume,
      settings
    });

    const application = await prisma.application.create({
      data: {
        companyName: input.companyName,
        userId: user.id,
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
