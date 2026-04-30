import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, created, ok, readJson } from "@/lib/http";
import { createDevice, isDeviceStatus, listDevices } from "@/lib/server-store";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const storageGb = Number(searchParams.get("storageGb"));
  const maxPrice = Number(searchParams.get("maxPrice"));
  const minRating = Number(searchParams.get("minRating"));
  const units = Number(searchParams.get("units"));

  return ok(
    await listDevices({
      availableOnly: searchParams.get("availableOnly") === "true",
      location: searchParams.get("location") ?? undefined,
      maxPrice: Number.isFinite(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
      minRating: Number.isFinite(minRating) && minRating > 0 ? minRating : undefined,
      model: searchParams.get("model") ?? undefined,
      stockMode: searchParams.get("stockMode") === "raw" ? "raw" : "available",
      storageGb: Number.isFinite(storageGb) && storageGb > 0 ? storageGb : undefined,
      units: Number.isFinite(units) && units > 0 ? units : undefined,
    }),
  );
}

export async function POST(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const body = await readJson<{
    batteryHealth: number;
    category: string;
    imei: string;
    location: string;
    modelName: string;
    pricePerDay: number;
    salePrice: number;
    sellable: boolean;
    status: string;
    stock: number;
    storageGb: number;
  }>(request);

  if (!body?.modelName || !body.imei) {
    return badRequest("modelName and imei are required");
  }

  if (body.status && !isDeviceStatus(body.status)) {
    return badRequest("Invalid device status");
  }

  return created(
    await createDevice({
      ...body,
      status: body.status && isDeviceStatus(body.status) ? body.status : undefined,
    }),
  );
}
