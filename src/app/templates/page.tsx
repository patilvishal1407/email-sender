import { TemplateManager } from "@/features/templates/template-manager";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const user = await requireUser();
  const templates = await prisma.emailTemplate.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Template Management</h1>
        <p className="text-sm text-muted-foreground">Create, preview, duplicate, and maintain reusable outreach emails.</p>
      </div>
      <TemplateManager templates={templates} />
    </div>
  );
}
