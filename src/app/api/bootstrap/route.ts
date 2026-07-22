import { prisma } from "@/lib/prisma";
import { ok, handleRouteError } from "@/lib/api-response";

export async function GET() {
  try {
    const [templates, resumes, settings, statuses] = await Promise.all([
      prisma.emailTemplate.findMany({ orderBy: { name: "asc" } }),
      prisma.resume.findMany({ orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
      prisma.settings.findFirst(),
      prisma.applicationStatus.findMany({ orderBy: { name: "asc" } })
    ]);

    return ok({ templates, resumes, settings, statuses });
  } catch (error) {
    return handleRouteError(error);
  }
}
