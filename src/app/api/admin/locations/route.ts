import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, created, ok, readJson } from "@/lib/http";
import { createLocationLog, listLocationLogs } from "@/lib/server-store";

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const deviceId = new URL(request.url).searchParams.get("deviceId") ?? undefined;
  return ok(await listLocationLogs(deviceId));
}

export async function POST(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const body = await readJson<{
    deviceId: string;
    lat: number;
    lng: number;
  }>(request);

  if (!body?.deviceId || typeof body.lat !== "number" || typeof body.lng !== "number") {
    return badRequest("deviceId, lat, and lng are required");
  }

  return created(
    await createLocationLog({
      deviceId: body.deviceId,
      lat: body.lat,
      lng: body.lng,
    }),
  );
}
