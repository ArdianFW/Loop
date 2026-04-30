import { requireAdminApi } from "@/lib/admin-api";
import { ok } from "@/lib/http";
import { getDashboardMetrics } from "@/lib/server-store";

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  return ok(await getDashboardMetrics());
}
