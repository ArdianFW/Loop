import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, notFound, ok, readJson } from "@/lib/http";
import { getDevice, isDeviceStatus, updateDevice } from "@/lib/server-store";
import { isIphoneTrackable } from "@/lib/tracking";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const device = await getDevice(id);

  if (!device) {
    return notFound("Device not found");
  }

  return ok(device);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const { id } = await params;
  const currentDevice = await getDevice(id);

  if (!currentDevice) {
    return notFound("Device not found");
  }

  const body = await readJson<{
    batteryHealth: number;
    findMyStatus: "online" | "offline" | "attention";
    icloudAccountEmail: string;
    icloudConnectedAt: string;
    icloudLastSyncAt: string;
    mdmProfileLocked: boolean;
    pricePerDay: number;
    salePrice: number;
    sellable: boolean;
    status: string;
    stock: number;
  }>(request);

  if (!body) {
    return badRequest("Invalid JSON body");
  }

  if (body.status && !isDeviceStatus(body.status)) {
    return badRequest("Invalid device status");
  }
  if (
    body.findMyStatus &&
    body.findMyStatus !== "online" &&
    body.findMyStatus !== "offline" &&
    body.findMyStatus !== "attention"
  ) {
    return badRequest("Invalid Find My status");
  }

  const status = body.status && isDeviceStatus(body.status) ? body.status : undefined;
  const updatesIcloud =
    "icloudAccountEmail" in body || "icloudConnectedAt" in body || "icloudLastSyncAt" in body;

  if (updatesIcloud && !isIphoneTrackable(currentDevice)) {
    return badRequest("iCloud can only be connected to iPhone units");
  }

  const device = await updateDevice(id, {
    batteryHealth: body.batteryHealth,
    findMyStatus: body.findMyStatus,
    icloudAccountEmail: body.icloudAccountEmail,
    icloudConnectedAt: body.icloudConnectedAt,
    icloudLastSyncAt: body.icloudLastSyncAt,
    mdmProfileLocked: body.mdmProfileLocked,
    pricePerDay: body.pricePerDay,
    salePrice: body.salePrice,
    sellable: body.sellable,
    status,
    stock: body.stock,
  });

  if (!device) {
    return notFound("Device not found");
  }

  return ok(device);
}
