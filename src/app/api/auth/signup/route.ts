import { ROLE_TEMPLATE_BODY, ROLE_TEMPLATE_SUBJECT } from "@/features/roles/role-options";
import { DEFAULT_SIGNATURE } from "@/features/settings/default-signature";
import { signupSchema } from "@/features/auth/auth.validation";
import { fail, handleRouteError, ok } from "@/lib/api-response";
import { setSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST(request: Request) {
  try {
    await assertSameOriginRequest();
    const input = signupSchema.parse(await request.json());
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) return fail("An account with this email already exists.", 409);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: hashPassword(input.password),
        settings: {
          create: {
            senderName: input.name,
            senderEmail: input.email,
            signature: DEFAULT_SIGNATURE
          }
        },
        templates: {
          create: {
            name: "Reference Template",
            subject: ROLE_TEMPLATE_SUBJECT,
            body: ROLE_TEMPLATE_BODY
          }
        }
      }
    });

    await setSession(user.id);
    return ok({ id: user.id, name: user.name, email: user.email, role: user.role }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
