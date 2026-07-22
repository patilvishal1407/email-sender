import { fail, handleRouteError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function POST(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const { id } = await params;
    const template = await prisma.emailTemplate.findUnique({ where: { id } });
    if (!template) return fail("Template not found.", 404);
    const copy = await prisma.emailTemplate.create({
      data: {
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
