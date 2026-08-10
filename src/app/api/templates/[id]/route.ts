import { templateSchema } from "@/features/templates/templates.validation";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const { id } = await params;
    const input = templateSchema.parse(await request.json());
    const existing = await prisma.emailTemplate.findFirst({ where: { id, userId: user.id } });
    if (!existing) return fail("Template not found.", 404);
    const template = await prisma.emailTemplate.update({ where: { id }, data: input });
    return ok(template);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const { id } = await params;
    const count = await prisma.application.count({ where: { templateId: id, userId: user.id } });
    if (count > 0) return fail("Templates used by applications cannot be deleted.", 409);
    const existing = await prisma.emailTemplate.findFirst({ where: { id, userId: user.id } });
    if (!existing) return fail("Template not found.", 404);
    await prisma.emailTemplate.delete({ where: { id } });
    return ok({ id });
  } catch (error) {
    return handleRouteError(error);
  }
}
