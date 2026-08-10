import { SettingsForm } from "@/features/settings/settings-form";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireUser();
  const settings = await prisma.settings.findUnique({
    where: { userId: user.id },
    select: {
      senderName: true,
      senderEmail: true,
      smtpHost: true,
      smtpPort: true,
      smtpUser: true,
      smtpPassword: true,
      phone: true,
      linkedin: true,
      github: true,
      portfolio: true,
      signature: true,
      defaultResumeId: true,
      defaultTemplateId: true
    }
  });
  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    select: { id: true, name: true }
  });
  const templates = await prisma.emailTemplate.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true }
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure sender identity, reusable signature, and default assets.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Sender Profile</CardTitle>
          <CardDescription>These values populate placeholders in your templates.</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm settings={settings} resumes={resumes} templates={templates} />
        </CardContent>
      </Card>
    </div>
  );
}
