import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, created, ok, readJson } from "@/lib/http";
import { createCommand, listCommandLogs } from "@/lib/server-store";
import type { CommandType } from "@/lib/types";

function isCommandType(value: unknown): value is CommandType {
  return value === "lock" || value === "wipe" || value === "sound" || value === "track";
}

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const deviceId = new URL(request.url).searchParams.get("deviceId") ?? undefined;
  return ok(await listCommandLogs(deviceId));
}

export async function POST(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const body = await readJson<{
    commandType: string;
    deviceId: string;
    triggeredBy: string;
  }>(request);

  if (!body?.deviceId || !isCommandType(body.commandType)) {
    return badRequest("deviceId and valid commandType are required");
  }

  const command = await createCommand({
    commandType: body.commandType,
    deviceId: body.deviceId,
    triggeredBy: body.triggeredBy,
  });

  if (!command) {
    return badRequest("Device does not exist");
  }

  return created(command);
}
