import { requireAdminApi } from "@/lib/admin-api";
import { badRequest, notFound, ok, readJson } from "@/lib/http";
import { listAdminUsers, updateAdminUserProfile } from "@/lib/server-store";
import type { UserRole } from "@/lib/types";

function isUserRole(value: unknown): value is UserRole {
  return (
    value === "super_admin" ||
    value === "staff_ops" ||
    value === "staff_security" ||
    value === "customer"
  );
}

export async function GET(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  return ok(await listAdminUsers());
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi(request);
  if (denied) return denied;

  const body = await readJson<{
    email?: string;
    name?: string;
    password?: string;
    role: string;
    userId: string;
  }>(request);

  if (!body?.userId) {
    return badRequest("userId is required");
  }

  if (body.role && !isUserRole(body.role)) {
    return badRequest("Valid role is required");
  }

  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return badRequest("Valid email is required");
  }

  if (body.password && body.password.length < 8) {
    return badRequest("Password must be at least 8 characters");
  }

  const user = await updateAdminUserProfile(body.userId, {
    email: body.email,
    name: body.name,
    password: body.password,
    role: body.role && isUserRole(body.role) ? body.role : undefined,
  });

  if (!user) {
    return notFound("User not found");
  }

  return ok(user);
}
