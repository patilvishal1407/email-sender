import { SettingsForm } from "@/features/settings/settings-form";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [settings, resumes, templates] = await Promise.all([
    prisma.settings.findFirst(),
    prisma.resume.findMany({ orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
    prisma.emailTemplate.findMany({ orderBy: { name: "asc" } })
  ]);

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
