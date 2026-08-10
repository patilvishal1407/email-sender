import { ApplicationForm } from "@/features/applications/application-form";
import {
  DEFAULT_ROLE_OPTIONS,
  ROLE_TEMPLATE_BODY,
  ROLE_TEMPLATE_SUBJECT
} from "@/features/roles/role-options";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewApplicationPage() {
  const user = await requireUser();
  for (const role of DEFAULT_ROLE_OPTIONS) {
    const existingTemplate = await prisma.emailTemplate.findFirst({ where: { userId: user.id, name: role } });
    const data = {
      userId: user.id,
      name: role,
      subject: ROLE_TEMPLATE_SUBJECT,
      body: ROLE_TEMPLATE_BODY
    };

    if (!existingTemplate) {
      await prisma.emailTemplate.create({ data });
    }
  }

  const [resumes, templates, settings] = await Promise.all([
    prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: { id: true, name: true, isDefault: true }
    }),
    prisma.emailTemplate.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true }
    }),
    prisma.settings.findUnique({
      where: { userId: user.id },
      select: { defaultResumeId: true, defaultTemplateId: true }
    })
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New Application</h1>
        <p className="text-sm text-muted-foreground">Choose a role, enter the HR email, preview, and send.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
          <CardDescription>The template and matching resume are selected automatically.</CardDescription>
        </CardHeader>
        <CardContent>
          <ApplicationForm resumes={resumes} templates={templates} settings={settings} />
        </CardContent>
      </Card>
    </div>
  );
}
