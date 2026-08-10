import { z } from "zod";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

type Params = { params: Promise<{ id: string }> };

const userUpdateSchema = z.object({
  status: z.enum(["ACTIVE", "DISABLED"])
});

export async function PATCH(request: Request, { params }: Params) {
  try {
    await assertSameOriginRequest();
    const admin = await requireAdmin();
    const { id } = await params;
    if (id === admin.id) return fail("You cannot disable your own admin account.", 400);

    const input = userUpdateSchema.parse(await request.json());
    const user = await prisma.user.update({
      where: { id },
      data: input,
      select: { id: true, name: true, email: true, role: true, status: true }
    });

    return ok(user);
  } catch (error) {
    return handleRouteError(error);
  }
}
