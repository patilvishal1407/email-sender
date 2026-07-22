import { handleRouteError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function POST(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const { id } = await params;
    const resume = await prisma.$transaction(async (tx) => {
      await tx.resume.updateMany({ data: { isDefault: false } });
      return tx.resume.update({ where: { id }, data: { isDefault: true } });
    });
    return ok(resume);
  } catch (error) {
    return handleRouteError(error);
  }
}
