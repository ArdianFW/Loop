"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Repeat2,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function SiteHeader({ showAdmin = false }: { showAdmin?: boolean }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);
  const displayName = session?.user.name ?? "User";
  const initial = displayName.slice(0, 1).toUpperCase();

  useEffect(() => {
    if (!isAuthenticated || showAdmin) {
      return;
    }

    let active = true;
    fetch("/api/session", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((payload: { data?: { isAdmin?: boolean } } | undefined) => {
        if (active && payload?.data?.isAdmin) {
          window.location.replace("/admin");
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [isAuthenticated, showAdmin]);

  async function signOut() {
    await authClient.signOut();
    await refetch();
    window.location.href = "/login";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-brand-ink shadow-sm backdrop-blur">
      <div className="page-shell grid min-h-16 grid-cols-[auto_1fr_auto] items-center gap-3 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3 font-bold">
          <span className="grid size-10 place-items-center rounded bg-brand-blue text-white">
            <Repeat2 className="size-5" aria-hidden="true" />
          </span>
          <span className="truncate text-xl">Loop</span>
        </Link>
        <nav className="col-span-3 row-start-2 flex justify-center sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <Link
            className="flex w-full items-center justify-center gap-2 rounded px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue sm:w-auto"
            href="/search"
          >
            <Search className="size-4" aria-hidden="true" />
            Search Items
          </Link>
        </nav>
        <div className="col-start-3 row-start-1 ml-auto flex items-center gap-2">
          <button
            className="hidden rounded px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 sm:block"
            type="button"
          >
            IDR
          </button>
          {isAuthenticated ? (
            <>
              <button
                aria-label="Notifications"
                className="hidden size-10 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-blue hover:text-brand-blue sm:grid"
                type="button"
              >
                <Bell className="size-4" aria-hidden="true" />
              </button>
              <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue [&::-webkit-details-marker]:hidden">
                  <span className="grid size-6 place-items-center rounded-full bg-brand-blue text-xs text-white">
                    {initial}
                  </span>
                  <span className="hidden sm:inline">{displayName.split(" ")[0]}</span>
                  <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="absolute right-0 top-12 z-50 w-[min(16rem,calc(100vw-1.5rem))] overflow-hidden rounded border border-slate-200 bg-white py-2 text-brand-ink shadow-soft">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-bold text-brand-ink">{displayName}</p>
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden="true" />
                      Verified customer
                    </p>
                  </div>
                  <Link
                    className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                    href="/bookings"
                  >
                    <Smartphone className="size-4" aria-hidden="true" />
                    My Orders
                  </Link>
                  <div className="my-2 border-t border-slate-100" />
                  <Link
                    className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                    href="/profile"
                  >
                    <User className="size-4" aria-hidden="true" />
                    Profile
                  </Link>
                  <Link
                    className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                    href="/settings"
                  >
                    <Settings className="size-4" aria-hidden="true" />
                    Settings
                  </Link>
                  <Link
                    className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                    href="/help"
                  >
                    <CircleHelp className="size-4" aria-hidden="true" />
                    Help Center
                  </Link>
                  {showAdmin ? (
                    <Link
                      className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-blue"
                      href="/admin"
                    >
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      Admin
                    </Link>
                  ) : null}
                  <div className="my-2 border-t border-slate-100" />
                  <button
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-bold text-slate-700 hover:bg-slate-100 hover:text-brand-coral"
                    onClick={signOut}
                    type="button"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </details>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                className="hidden rounded border border-brand-blue px-3 py-2 text-sm font-bold text-brand-blue hover:bg-blue-50 sm:inline-flex"
                href="/login"
              >
                Register
              </Link>
              <Link
                className="rounded bg-brand-blue px-3 py-2 text-sm font-bold text-white hover:bg-blue-700"
                aria-disabled={isPending}
                href="/login"
              >
                Sign in
              </Link>
            </div>
          )}
          {showAdmin ? (
            <Link
              href="/admin"
              aria-label="Admin dashboard"
              className="grid size-10 place-items-center rounded bg-brand-ink text-white hover:bg-slate-800"
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}
