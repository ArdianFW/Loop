import { badRequest, notFound, ok, readJson } from "@/lib/http";
import { isRentalStatus, updateRental } from "@/lib/server-store";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJson<{
    handoverMethod: "delivery" | "pickup";
    isOverdue: boolean;
    paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
    status: string;
  }>(request);

  if (!body) {
    return badRequest("Invalid JSON body");
  }

  if (body.status && !isRentalStatus(body.status)) {
    return badRequest("Invalid rental status");
  }

  const status = body.status && isRentalStatus(body.status) ? body.status : undefined;

  const rental = await updateRental(id, {
    handoverMethod: body.handoverMethod,
    isOverdue: body.isOverdue,
    paymentStatus: body.paymentStatus,
    status,
  });

  if (!rental) {
    return notFound("Rental not found");
  }

  return ok(rental);
}
