import { ApplicationForm } from "@/features/applications/application-form";
import {
  DEFAULT_ROLE_OPTIONS,
  ROLE_TEMPLATE_BODY,
  ROLE_TEMPLATE_SUBJECT
} from "@/features/roles/role-options";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function NewApplicationPage() {
  for (const role of DEFAULT_ROLE_OPTIONS) {
    const existingTemplate = await prisma.emailTemplate.findFirst({ where: { name: role } });
    const data = {
      name: role,
      subject: ROLE_TEMPLATE_SUBJECT,
      body: ROLE_TEMPLATE_BODY
    };

    if (!existingTemplate) {
      await prisma.emailTemplate.create({ data });
    } else if (existingTemplate.subject !== data.subject || existingTemplate.body !== data.body) {
      await prisma.emailTemplate.update({ where: { id: existingTemplate.id }, data });
    }
  }

  const [resumes, templates, settings] = await Promise.all([
    prisma.resume.findMany({ orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
    prisma.emailTemplate.findMany({ orderBy: { name: "asc" } }),
    prisma.settings.findFirst()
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
