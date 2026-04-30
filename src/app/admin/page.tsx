"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CalendarClock,
  ClipboardCheck,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { isIphoneTrackable } from "@/lib/tracking";
import { formatCurrency, formatDate, orderTypeLabel, rentalStatusLabel } from "@/lib/utils";
import type { DashboardMetrics, RentalStatus } from "@/lib/types";

const emptyMetrics: DashboardMetrics = {
  activeRentals: 0,
  gmv: 0,
  mdmHealthyPercent: 0,
  overdueUnits: 0,
  verificationQueue: 0,
};

const runningRentalStatuses: RentalStatus[] = ["approved", "handover", "active", "overdue"];

function toLocalDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getDaysRemaining(endDate: string) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = toLocalDate(endDate);
  return Math.max(Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)), 0);
}

export default function AdminOverviewPage() {
  const { data: dashboardMetrics, error: metricsError, isLoading } = useApi(
    () => apiClient.metrics.get(),
    emptyMetrics,
    [],
  );
  const { data: devices } = useApi(() => apiClient.devices.list(), [], []);
  const { data: rentals } = useApi(() => apiClient.rentals.list(), [], []);
  const { data: customers } = useApi(() => apiClient.customers.list(), [], []);
  const { data: users } = useApi(() => apiClient.users.list(), [], []);
  const pendingRentals = rentals.filter((rental) => rental.status === "pending_verification");
  const activeRentals = rentals.filter((rental) => rental.status === "active" || rental.status === "overdue");
  const runningRentals = rentals.filter((rental) => runningRentalStatuses.includes(rental.status));
  const purchaseOrders = rentals.filter((rental) => rental.orderType === "purchase");
  const availableDevices = devices.filter((device) => device.status === "available");
  const trackableIphones = devices.filter(isIphoneTrackable);
  const securityAttentionDevices = devices.filter(
    (device) =>
      isIphoneTrackable(device) &&
      (!device.icloudAccountEmail ||
        !device.mdmProfileLocked ||
        device.findMyStatus === "attention" ||
        device.geofenceStatus === "outside"),
  );
  const trackingHealthyPercent = trackableIphones.length
    ? Math.round(
        (trackableIphones.filter(
          (device) =>
            device.mdmProfileLocked &&
            device.icloudAccountEmail &&
            device.findMyStatus !== "attention" &&
            device.geofenceStatus !== "outside",
        ).length /
          trackableIphones.length) *
          100,
      )
    : 0;

  const managementModules = [
    {
      href: "/admin/orders",
      title: "Verification queue",
      detail: `${pendingRentals.length} order waiting for action`,
      icon: ClipboardCheck,
      tone: "text-brand-blue",
    },
    {
      href: "/admin/inventory",
      title: "Inventory control",
      detail: `${availableDevices.length} units available`,
      icon: PackageCheck,
      tone: "text-emerald-600",
    },
    {
      href: "/admin/users",
      title: "User management",
      detail: `${users.length} registered account`,
      icon: Users,
      tone: "text-violet-700",
    },
    {
      href: "/admin/security",
      title: "iPhone tracking",
      detail: `${securityAttentionDevices.length} iPhone needs review`,
      icon: ShieldAlert,
      tone: "text-brand-coral",
    },
    {
      href: "/admin/finance",
      title: "Finance ledger",
      detail: `${formatCurrency(dashboardMetrics.gmv)} GMV`,
      icon: Banknote,
      tone: "text-brand-ink",
    },
  ];

  return (
    <AdminShell
      title="Dashboard Manajemen Admin"
      subtitle="Kelola order, inventory, keamanan perangkat, dan finance dari satu layar operasional."
    >
      {metricsError ? (
        <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {metricsError}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          detail={isLoading ? "Loading..." : "Gross settled and pending transaction value"}
          icon={Banknote}
          label="GMV"
          value={formatCurrency(dashboardMetrics.gmv)}
        />
        <MetricCard
          detail="Rental units currently in customer hands"
          icon={Smartphone}
          label="Active rentals"
          value={String(dashboardMetrics.activeRentals)}
        />
        <MetricCard
          detail="Needs immediate ops follow-up"
          icon={AlertTriangle}
          label="Overdue units"
          value={String(dashboardMetrics.overdueUnits)}
        />
        <MetricCard
          detail="KTP validation waiting for staff"
          icon={ClipboardCheck}
          label="Verification queue"
          value={String(dashboardMetrics.verificationQueue)}
        />
        <MetricCard
          detail="Trackable iPhones with healthy iCloud/security status"
          icon={ShieldCheck}
          label="iPhone tracking"
          value={`${trackingHealthyPercent}%`}
        />
      </div>
      <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {managementModules.map((module) => {
          const Icon = module.icon;
          return (
            <Link
              className="group rounded border border-slate-200 bg-white p-5 shadow-sm hover:border-brand-blue"
              href={module.href}
              key={module.href}
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`grid size-11 place-items-center rounded bg-slate-50 ${module.tone}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <ArrowRight className="size-4 text-slate-400 group-hover:text-brand-blue" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-brand-ink">{module.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{module.detail}</p>
            </Link>
          );
        })}
      </section>
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-amber-700">Action required</p>
          <p className="mt-2 text-2xl font-bold text-brand-ink">{pendingRentals.length}</p>
          <p className="mt-1 text-sm text-amber-800">KTP/payment requests waiting for approval.</p>
        </div>
        <div className="rounded border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Active fleet</p>
          <p className="mt-2 text-2xl font-bold text-brand-ink">{activeRentals.length}</p>
          <p className="mt-1 text-sm text-blue-900">Rentals currently in customer hands.</p>
        </div>
        <div className="rounded border border-red-100 bg-red-50 p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-red-700">Security review</p>
          <p className="mt-2 text-2xl font-bold text-brand-ink">{securityAttentionDevices.length}</p>
          <p className="mt-1 text-sm text-red-800">iPhone iCloud, security, or geofence signals need attention.</p>
        </div>
      </section>
      <section className="mt-6 rounded border border-emerald-100 bg-emerald-50 p-4">
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">Sales channel</p>
        <p className="mt-2 text-2xl font-bold text-brand-ink">{purchaseOrders.length}</p>
        <p className="mt-1 text-sm text-emerald-800">Purchase orders handled through the same verification flow.</p>
      </section>
      <section className="mt-6 rounded border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Rental berjalan</p>
            <h2 className="mt-1 text-xl font-bold text-brand-ink">Order aktif customer</h2>
            <p className="mt-1 text-sm text-slate-600">
              Menampilkan rental dan pembelian dengan status approved, handover, active, dan overdue.
            </p>
          </div>
          <div className="rounded bg-blue-50 px-4 py-3 text-sm font-bold text-brand-blue">
            {runningRentals.length} unit berjalan
          </div>
        </div>
        <div className="mt-5 grid gap-3">
          {runningRentals.map((rental) => {
            const device = devices.find((item) => item.id === rental.deviceId);
            const customer = customers.find((item) => item.id === rental.customerId);
            const daysRemaining = getDaysRemaining(rental.endDate);

            return (
              <article
                className="grid gap-4 rounded border border-slate-200 bg-slate-50 p-4 lg:grid-cols-[96px_1fr_auto]"
                key={`running-${rental.id}`}
              >
                {device ? (
                  <img
                    alt={device.modelName}
                    className="h-24 w-full rounded object-cover lg:size-24"
                    src={device.imageUrl}
                  />
                ) : (
                  <div className="grid h-24 place-items-center rounded bg-white text-sm font-bold text-slate-400 lg:size-24">
                    Unit
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                    <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                    <StatusBadge value={rental.paymentStatus} />
                  </div>
                  <h3 className="mt-3 break-words text-lg font-bold text-brand-ink">
                    {device?.modelName ?? rental.deviceId}
                  </h3>
                  <div className="mt-2 grid gap-2 text-sm text-slate-600 sm:grid-cols-2 xl:grid-cols-4">
                    <p>
                      <span className="font-bold text-slate-700">Customer:</span>{" "}
                      {customer?.fullName ?? rental.customerId}
                    </p>
                    <p>
                      <span className="font-bold text-slate-700">Phone:</span>{" "}
                      {customer?.phone || "-"}
                    </p>
                    <p>
                      <span className="font-bold text-slate-700">Unit ID:</span>{" "}
                      {device?.imei ?? rental.deviceId}
                    </p>
                    <p>
                      <span className="font-bold text-slate-700">Periode:</span>{" "}
                      {rental.orderType === "purchase"
                        ? "Purchase order"
                        : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`}
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 rounded bg-white p-3 text-sm shadow-sm lg:min-w-44">
                  <p className="flex items-center gap-2 font-bold text-emerald-700">
                    <CalendarClock className="size-4" aria-hidden="true" />
                    {rental.orderType === "purchase" ? "Fulfillment berjalan" : `${daysRemaining} hari tersisa`}
                  </p>
                  <p className="font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                  <Link
                    className="rounded bg-brand-blue px-3 py-2 text-center text-xs font-bold text-white"
                    href="/admin/orders"
                  >
                    Kelola order
                  </Link>
                </div>
              </article>
            );
          })}
          {runningRentals.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-slate-600">
              Belum ada order yang sedang berjalan.
            </div>
          ) : null}
        </div>
      </section>
      <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <section className="min-w-0 rounded border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-xl font-bold text-brand-ink">Recent order requests</h2>
          <div className="mt-4 overflow-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Item</th>
                  <th className="py-3 pr-4">Dates</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {rentals.map((rental) => {
                  const device = devices.find((item) => item.id === rental.deviceId);
                  return (
                    <tr className="border-b border-slate-100" key={rental.id}>
                      <td className="py-3 pr-4 font-bold text-brand-ink">{rental.id}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                      </td>
                      <td className="py-3 pr-4">{device?.modelName ?? rental.deviceId}</td>
                      <td className="py-3 pr-4">
                        {rental.orderType === "purchase"
                          ? "Purchase order"
                          : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge value={rental.paymentStatus} />
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-brand-ink">iPhone tracking snapshot</h2>
          <div className="mt-4 grid gap-3">
            {trackableIphones.map((device) => (
              <div className="min-w-0 rounded bg-slate-50 p-3" key={device.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 break-words font-bold text-brand-ink">{device.modelName}</p>
                  <StatusBadge value={device.icloudAccountEmail ? device.findMyStatus : "offline"} />
                </div>
                <p className="mt-1 break-words text-sm leading-6 text-slate-600">
                  <span className="font-semibold text-slate-700">iCloud / Find My</span>
                  <span className="mx-1 text-slate-400">-</span>
                  {device.icloudAccountEmail
                    ? device.mdmProfileLocked
                      ? `Connected to ${device.icloudAccountEmail}`
                      : "Profile review needed"
                    : "Not connected"}
                </p>
              </div>
            ))}
            {trackableIphones.length === 0 ? (
              <div className="rounded border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
                No iPhone units available for iCloud tracking.
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
