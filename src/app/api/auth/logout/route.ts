import { ok } from "@/lib/api-response";
import { clearSession } from "@/lib/auth";
import { assertSameOriginRequest } from "@/lib/request-guard";

export async function POST() {
  await assertSameOriginRequest();
  await clearSession();
  return ok({ loggedOut: true });
}
