import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/authz";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const context = await getAuthContext(await headers());

  if (!context) {
    redirect("/login?next=/admin");
  }

  if (!context.isAdmin) {
    redirect("/");
  }

  return children;
}
