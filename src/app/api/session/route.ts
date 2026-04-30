import { headers } from "next/headers";
import { notFound, ok } from "@/lib/http";
import { getAuthContext } from "@/lib/authz";

export async function GET() {
  const context = await getAuthContext(await headers());

  if (!context) {
    return notFound("Session not found");
  }

  return ok({
    isAdmin: context.isAdmin,
    role: context.role,
    user: context.session.user,
  });
}
