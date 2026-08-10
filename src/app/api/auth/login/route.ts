import { loginSchema } from "@/features/auth/auth.validation";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { setSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = loginSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { email: input.email } });

    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      return fail("Invalid email or password.", 401);
    }

    if (user.status !== "ACTIVE") {
      return fail("This account is disabled.", 403);
    }

    await setSession(user.id);
    return ok({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    return handleRouteError(error);
  }
}
