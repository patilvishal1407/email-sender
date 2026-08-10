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
    const template = await prisma.emailTemplate.findFirst({ where: { id, userId: user.id } });
    if (!template) return fail("Template not found.", 404);
    const copy = await prisma.emailTemplate.create({
      data: {
        userId: user.id,
        name: `${template.name} Copy`,
        subject: template.subject,
        body: template.body
      }
    });
    return ok(copy, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
