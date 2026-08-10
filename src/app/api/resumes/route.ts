import { prepareResumeFile } from "@/features/resumes/resume-storage";
import { handleRouteError, fail, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function GET() {
  try {
    const user = await requireUser();
    const resumes = await prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }]
    });
    return ok(resumes);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const form = await request.formData();
    const file = form.get("file");
    const name = String(form.get("name") || "").trim();

    if (!(file instanceof File)) return fail("Resume file is required.", 422);
    if (!name) return fail("Resume name is required.", 422);

    const saved = await prepareResumeFile(file);
    const existingCount = await prisma.resume.count({ where: { userId: user.id } });

    const resume = await prisma.$transaction(async (tx) => {
      if (existingCount === 0) {
        await tx.resume.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      }
      return tx.resume.create({
        data: {
          userId: user.id,
          name,
          fileName: saved.fileName,
          filePath: saved.filePath,
          fileData: saved.fileData,
          fileMimeType: saved.fileMimeType,
          isDefault: existingCount === 0
        }
      });
    });

    return ok(resume, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
