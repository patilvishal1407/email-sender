import { fail, handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function POST(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const { id } = await params;
    const resume = await prisma.$transaction(async (tx) => {
      const existing = await tx.resume.findFirst({ where: { id, userId: user.id } });
      if (!existing) return null;
      await tx.resume.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      return tx.resume.update({ where: { id }, data: { isDefault: true } });
    });
    if (!resume) return fail("Resume not found.", 404);
    return ok(resume);
  } catch (error) {
    return handleRouteError(error);
  }
}
