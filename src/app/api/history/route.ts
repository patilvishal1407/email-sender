import { historyQuerySchema } from "@/features/applications/applications.validation";
import { handleRouteError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const pageSize = 10;

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const query = historyQuerySchema.parse(Object.fromEntries(url.searchParams.entries()));
    const where: Prisma.ApplicationWhereInput = query.q
      ? {
          userId: user.id,
          OR: [
            { companyName: { contains: query.q, mode: "insensitive" } },
            { jobRole: { contains: query.q, mode: "insensitive" } },
            { hrEmail: { contains: query.q, mode: "insensitive" } },
            { status: { name: { contains: query.q, mode: "insensitive" } } }
          ]
        }
      : { userId: user.id };

    const orderBy: Prisma.ApplicationOrderByWithRelationInput =
      query.sort === "company"
        ? { companyName: query.direction }
        : query.sort === "role"
          ? { jobRole: query.direction }
          : query.sort === "email"
            ? { hrEmail: query.direction }
            : query.sort === "status"
              ? { status: { name: query.direction } }
              : { sentAt: query.direction };

    const [items, total] = await Promise.all([
      prisma.application.findMany({
        where,
        orderBy,
        skip: (query.page - 1) * pageSize,
        take: pageSize,
        include: { resume: true, template: true, status: true }
      }),
      prisma.application.count({ where })
    ]);

    return ok({ items, page: query.page, pageSize, total, pages: Math.ceil(total / pageSize) });
  } catch (error) {
    return handleRouteError(error);
  }
}
