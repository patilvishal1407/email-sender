import { deleteResumeFile, prepareResumeFile } from "@/features/resumes/resume-storage";
import { resumeRenameSchema } from "@/features/resumes/resumes.validation";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const { id } = await params;

    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      const name = String(form.get("name") || "").trim();

      if (!(file instanceof File)) return fail("Resume file is required.", 422);
      if (!name) return fail("Resume name is required.", 422);

      const existing = await prisma.resume.findFirst({ where: { id, userId: user.id } });
      if (!existing) return fail("Resume not found.", 404);

      const saved = await prepareResumeFile(file);
      const resume = await prisma.resume.update({
        where: { id },
        data: {
          name,
          fileName: saved.fileName,
          filePath: saved.filePath,
          fileData: saved.fileData,
          fileMimeType: saved.fileMimeType,
          createdAt: new Date()
        }
      });

      await deleteResumeFile(existing.filePath);
      return ok(resume);
    }

    const input = resumeRenameSchema.parse(await request.json());
    const existing = await prisma.resume.findFirst({ where: { id, userId: user.id } });
    if (!existing) return fail("Resume not found.", 404);
    const resume = await prisma.resume.update({ where: { id }, data: input });
    return ok(resume);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const { id } = await params;
    const applicationCount = await prisma.application.count({ where: { resumeId: id, userId: user.id } });
    if (applicationCount > 0) return fail("Resumes used by sent applications cannot be deleted.", 409);
    const resume = await prisma.resume.findFirst({ where: { id, userId: user.id } });
    if (!resume) return fail("Resume not found.", 404);
    await prisma.resume.delete({ where: { id } });
    await deleteResumeFile(resume.filePath);
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
