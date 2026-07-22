import { templateSchema } from "@/features/templates/templates.validation";
import { handleRouteError, ok } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function GET() {
  try {
    const templates = await prisma.emailTemplate.findMany({ orderBy: { createdAt: "desc" } });
    return ok(templates);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = templateSchema.parse(await request.json());
    const template = await prisma.emailTemplate.create({ data: input });
    return ok(template, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
