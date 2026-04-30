import { forbidden, unauthorized } from "@/lib/http";
import { getAuthContext } from "@/lib/authz";

export async function requireAdminApi(request: Request) {
  const context = await getAuthContext(request.headers);

  if (!context) {
    return unauthorized();
  }

  if (!context.isAdmin) {
    return forbidden();
  }

  return undefined;
}
