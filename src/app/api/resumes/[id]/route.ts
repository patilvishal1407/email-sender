import { deleteResumeFile } from "@/features/resumes/resume-storage";
import { resumeRenameSchema } from "@/features/resumes/resumes.validation";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const { id } = await params;
    const input = resumeRenameSchema.parse(await request.json());
    const resume = await prisma.resume.update({ where: { id }, data: input });
    return ok(resume);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const { id } = await params;
    const applicationCount = await prisma.application.count({ where: { resumeId: id } });
    if (applicationCount > 0) return fail("Resumes used by sent applications cannot be deleted.", 409);
    const resume = await prisma.resume.findUnique({ where: { id } });
    if (!resume) return fail("Resume not found.", 404);
    await prisma.resume.delete({ where: { id } });
    await deleteResumeFile(resume.filePath);
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
