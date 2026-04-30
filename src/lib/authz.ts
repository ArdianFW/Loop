import { auth } from "@/lib/auth";
import { query } from "@/lib/db";
import type { UserRole } from "@/lib/types";

const adminRoles = new Set<UserRole>(["super_admin", "staff_ops", "staff_security"]);

type RoleRow = {
  role: UserRole | null;
};

export async function getSessionFromHeaders(headers: Headers) {
  return auth.api.getSession({ headers });
}

export async function getAuthUserRole(input: { email?: string; userId?: string }) {
  if (!input.email && !input.userId) {
    return "customer" satisfies UserRole;
  }

  const result = await query<RoleRow>(
    'SELECT COALESCE(role, $3) AS role FROM "user" WHERE id = $1 OR email = $2 LIMIT 1',
    [input.userId ?? "", input.email ?? "", "customer"],
  );

  return result.rows[0]?.role ?? ("customer" satisfies UserRole);
}

export async function getAuthContext(headers: Headers) {
  const session = await getSessionFromHeaders(headers);

  if (!session?.user) {
    return undefined;
  }

  const role = await getAuthUserRole({
    email: session.user.email,
    userId: session.user.id,
  });

  return {
    role,
    session,
    isAdmin: adminRoles.has(role),
  };
}
