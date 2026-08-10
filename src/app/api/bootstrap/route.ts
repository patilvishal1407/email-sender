import { prisma } from "@/lib/prisma";
import { ok, handleRouteError } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireUser();
    const [templates, resumes, settings, statuses] = await Promise.all([
      prisma.emailTemplate.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
      prisma.resume.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
      prisma.settings.findUnique({ where: { userId: user.id } }),
      prisma.applicationStatus.findMany({ orderBy: { name: "asc" } })
    ]);

    return ok({ templates, resumes, settings, statuses });
  } catch (error) {
    return handleRouteError(error);
  }
}
