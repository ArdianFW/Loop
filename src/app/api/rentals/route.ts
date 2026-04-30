import { badRequest, created, ok, readJson } from "@/lib/http";
import { createRental, isRentalStatus, listRentals } from "@/lib/server-store";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const status = searchParams.get("status");

  if (status && !isRentalStatus(status)) {
    return badRequest("Invalid rental status");
  }

  const rentalStatus = status && isRentalStatus(status) ? status : undefined;

  return ok(
    await listRentals({
      customerId: searchParams.get("customerId") ?? undefined,
      status: rentalStatus,
    }),
  );
}

export async function POST(request: Request) {
  const body = await readJson<{
    customerId: string;
    deviceId: string;
    endDate: string;
    handoverMethod: "delivery" | "pickup";
    insurance: boolean;
    orderType: "rental" | "purchase";
    startDate: string;
    units: number;
  }>(request);

  if (!body?.customerId || !body.deviceId) {
    return badRequest("customerId and deviceId are required");
  }
  const today = new Date().toISOString().slice(0, 10);
  const orderType = body.orderType === "purchase" ? "purchase" : "rental";
  if (orderType === "rental" && (!body.startDate || !body.endDate)) {
    return badRequest("startDate and endDate are required for rental orders");
  }

  const result = await createRental({
    customerId: body.customerId,
    deviceId: body.deviceId,
    endDate: orderType === "purchase" ? body.endDate || today : body.endDate ?? today,
    handoverMethod: body.handoverMethod,
    insurance: body.insurance,
    orderType,
    startDate: orderType === "purchase" ? body.startDate || today : body.startDate ?? today,
    units: body.units,
  });

  if (!result) {
    return badRequest("Customer or device does not exist");
  }

  return created(result);
}
