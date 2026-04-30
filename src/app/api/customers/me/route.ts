import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { badRequest, notFound, ok, readJson } from "@/lib/http";
import { getOrCreateCustomerForAuthUser, updateCustomerProfile } from "@/lib/server-store";
import { isValidIndonesianPhone, normalizePhoneInput } from "@/lib/validators";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return notFound("Customer session not found");
  }

  const customer = await getOrCreateCustomerForAuthUser({
    email: session.user.email,
    fullName: session.user.name,
    userId: session.user.id,
  });

  return ok(customer);
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return notFound("Customer session not found");
  }

  const customer = await getOrCreateCustomerForAuthUser({
    email: session.user.email,
    fullName: session.user.name,
    userId: session.user.id,
  });

  const body = await readJson<{
    fullName: string;
    ktpImgUrl?: string;
    nikKtp: string;
    phone: string;
  }>(request);

  if (!body) {
    return badRequest("Invalid JSON body");
  }

  const phone = body.phone !== undefined ? normalizePhoneInput(body.phone) : undefined;

  if (phone !== undefined && !isValidIndonesianPhone(phone)) {
    return badRequest("Phone number must use 08xxxxxxxxxx or 62xxxxxxxxxx format");
  }

  if (!body.ktpImgUrl && !body.fullName && !body.nikKtp && phone === undefined) {
    return badRequest("At least one customer profile field is required");
  }

  const updated = await updateCustomerProfile({
    customerId: customer.id,
    fullName: body.fullName,
    ktpImgUrl: body.ktpImgUrl,
    nikKtp: body.nikKtp,
    phone,
  });

  if (!updated) {
    return notFound("Customer profile not found");
  }

  return ok(updated);
}
