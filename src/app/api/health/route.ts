import { ok } from "@/lib/http";

export function GET() {
  return ok({
    name: "Loop API",
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
