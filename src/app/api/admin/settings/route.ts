import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, ok, readJson } from "@/lib/http";
import { getAdminSettings, updateAdminSettings } from "@/lib/server-store";
import type { AdminSettings } from "@/lib/types";

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  return ok(await getAdminSettings());
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const body = await readJson<Partial<AdminSettings>>(request);

  if (!body) {
    return badRequest("Invalid JSON body");
  }

  return ok(await updateAdminSettings(body));
}
