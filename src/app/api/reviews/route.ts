import { badRequest, created, ok, readJson } from "@/lib/http";
import { createReview, listReviews } from "@/lib/server-store";

export async function GET(request: Request) {
  const deviceId = new URL(request.url).searchParams.get("deviceId") ?? undefined;
  return ok(await listReviews(deviceId));
}

export async function POST(request: Request) {
  const body = await readJson<{
    comment: string;
    customerId: string;
    deviceId: string;
    rating: number;
    rentalId: string;
  }>(request);

  if (!body?.customerId || !body.deviceId || !body.rentalId || !body.comment || !body.rating) {
    return badRequest("customerId, deviceId, rentalId, rating, and comment are required");
  }

  return created(
    await createReview({
      comment: body.comment,
      customerId: body.customerId,
      deviceId: body.deviceId,
      rating: body.rating,
      rentalId: body.rentalId,
    }),
  );
}
