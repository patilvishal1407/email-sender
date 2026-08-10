import { historyQuerySchema } from "@/features/applications/applications.validation";
import { HistoryTable } from "@/features/history/history-table";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const pageSize = 10;

export default async function HistoryPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const user = await requireUser();
  const query = historyQuerySchema.parse({
    q: typeof params.q === "string" ? params.q : "",
    page: typeof params.page === "string" ? params.page : "1",
    sort: typeof params.sort === "string" ? params.sort : "sentAt",
    direction: typeof params.direction === "string" ? params.direction : "desc"
  });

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

  const [rows, total] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy,
      skip: (query.page - 1) * pageSize,
      take: pageSize,
      include: { resume: true, template: true, status: true }
    }),
    prisma.application.count({ where })
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">History</h1>
        <p className="text-sm text-muted-foreground">Search, sort, and review every sent application email.</p>
      </div>
      <HistoryTable
        rows={rows}
        total={total}
        page={query.page}
        pages={Math.ceil(total / pageSize)}
        q={query.q}
        sort={query.sort}
        direction={query.direction}
      />
    </div>
  );
}
