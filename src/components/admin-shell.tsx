"use client";

import Link from "next/link";
import {
  Banknote,
  Bell,
  ClipboardCheck,
  LayoutDashboard,
  Repeat2,
  Settings,
  ShieldAlert,
  Smartphone,
  UserCog,
  LogOut,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventory", icon: Smartphone },
  { href: "/admin/orders", label: "Orders", icon: ClipboardCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/security", label: "Security", icon: ShieldAlert },
  { href: "/admin/finance", label: "Finance", icon: Banknote },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { data: session, refetch } = authClient.useSession();
  const displayName = session?.user.name ?? "Admin";

  async function signOut() {
    await authClient.signOut();
    await refetch();
    window.location.href = "/login";
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-brand-ink shadow-sm backdrop-blur">
        <div className="page-shell flex min-h-16 items-center justify-between gap-3 py-3">
          <Link href="/admin" className="flex min-w-0 items-center gap-3 font-bold">
            <span className="grid size-10 place-items-center rounded bg-brand-ink text-white">
              <Repeat2 className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-lg">Loop</span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Admin
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 sm:flex">
              <UserCog className="size-4" aria-hidden="true" />
              {displayName}
            </span>
            <button
              aria-label="Admin notifications"
              className="grid size-10 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-blue hover:text-brand-blue"
              type="button"
            >
              <Bell className="size-4" aria-hidden="true" />
            </button>
            <button
              aria-label="Sign out"
              className="grid size-10 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-coral hover:text-brand-coral"
              onClick={signOut}
              type="button"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <main className="page-shell py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="h-fit rounded border border-slate-200 bg-white p-2 shadow-sm lg:sticky lg:top-24 lg:p-3">
            <p className="hidden px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-500 lg:block">
              Internal Console
            </p>
            <nav className="flex gap-1 overflow-x-auto lg:grid lg:overflow-visible">
              {adminLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    className="flex shrink-0 items-center gap-2 rounded px-3 py-3 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-brand-blue lg:gap-3"
                    href={item.href}
                    key={item.href}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <section className="min-w-0">
            <div className="mb-6">
              <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">
                Loop Admin
              </p>
              <h1 className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl">{title}</h1>
              <p className="mt-2 max-w-3xl text-slate-600">{subtitle}</p>
            </div>
            {children}
          </section>
        </div>
      </main>
    </>
  );
}
