import { ok } from "@/lib/http";
import { listCustomers } from "@/lib/server-store";

export async function GET() {
  return ok(await listCustomers());
}
