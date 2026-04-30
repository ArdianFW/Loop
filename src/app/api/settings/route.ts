import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { badRequest, notFound, ok, readJson } from "@/lib/http";
import { getCustomerByAuthUser, getCustomerSettings, updateCustomerSettings } from "@/lib/server-store";
import type { CustomerSettings } from "@/lib/types";

async function getCurrentCustomer() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return undefined;
  }

  return getCustomerByAuthUser({
    email: session.user.email,
    userId: session.user.id,
  });
}

export async function GET() {
  const customer = await getCurrentCustomer();

  if (!customer) {
    return notFound("Customer profile not found");
  }

  const settings = await getCustomerSettings(customer.id);
  return ok(settings);
}

export async function PATCH(request: Request) {
  const customer = await getCurrentCustomer();

  if (!customer) {
    return notFound("Customer profile not found");
  }

  const body = await readJson<Partial<CustomerSettings>>(request);

  if (!body) {
    return badRequest("Invalid JSON body");
  }

  const settings = await updateCustomerSettings(customer.id, body);
  return ok(settings);
}
