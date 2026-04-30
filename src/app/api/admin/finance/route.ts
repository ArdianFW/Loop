import { requireAdminApi } from "@/lib/admin-api";
import { ok } from "@/lib/http";
import { getFinanceSummary } from "@/lib/server-store";

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  return ok(await getFinanceSummary());
}
