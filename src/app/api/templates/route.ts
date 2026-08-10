import { templateSchema } from "@/features/templates/templates.validation";
import { handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function GET() {
  try {
    const user = await requireUser();
    const templates = await prisma.emailTemplate.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    return ok(templates);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const user = await requireUser();
    const input = templateSchema.parse(await request.json());
    const template = await prisma.emailTemplate.create({ data: { ...input, userId: user.id } });
    return ok(template, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
