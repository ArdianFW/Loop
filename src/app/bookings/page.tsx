"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, MessageSquareText, Star } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDate, orderTypeLabel, rentalStatusLabel } from "@/lib/utils";
import type { RentalStatus } from "@/lib/types";

const tabs: Array<"all" | RentalStatus> = [
  "all",
  "pending_verification",
  "approved",
  "handover",
  "active",
  "overdue",
  "completed",
  "cancelled",
];

const runningStatuses: RentalStatus[] = ["handover", "active", "overdue"];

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

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("all");
  const [reviewed, setReviewed] = useState<string[]>([]);
  const { data: customer, error: customerError } = useApi(() => apiClient.customers.me(), null, []);
  const { data: apiRentals, error: rentalsError, isLoading } = useApi(
    () => (customer ? apiClient.rentals.list({ customerId: customer.id }) : Promise.resolve([])),
    [],
    [customer?.id],
  );
  const { data: apiDevices } = useApi(() => apiClient.devices.list(), [], []);
  const approvedRentals = apiRentals.filter((rental) => rental.status === "approved");
  const runningRentals = apiRentals.filter((rental) => runningStatuses.includes(rental.status));
  const highlightedStatuses = new Set<RentalStatus>(["approved", ...runningStatuses]);
  const visibleRentals = apiRentals.filter((rental) => {
    if (activeTab === "all") {
      return !highlightedStatuses.has(rental.status);
    }

    return rental.status === activeTab;
  });

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Customer account</p>
          <h1 className="mt-2 text-3xl font-bold text-brand-ink">My orders</h1>
          <p className="mt-2 text-slate-600">Track rental, purchase, verification, payment, and handover status.</p>
        </div>
        <div className="mb-5 flex gap-2 overflow-auto">
          {tabs.map((tab) => (
            <button
              className={`shrink-0 rounded px-4 py-2 text-sm font-bold ${
                activeTab === tab ? "bg-brand-blue text-white" : "bg-white text-slate-600"
              }`}
              key={tab}
              onClick={() => setActiveTab(tab)}
              type="button"
            >
              {tab === "all" ? "All" : rentalStatusLabel(tab)}
            </button>
          ))}
        </div>
        {activeTab === "all" && runningRentals.length > 0 ? (
          <section className="mb-5 grid gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Order aktif berjalan</p>
                <h2 className="mt-1 text-xl font-bold text-brand-ink">Order yang sedang berjalan</h2>
              </div>
              <p className="text-sm font-bold text-brand-blue">{runningRentals.length} order aktif</p>
            </div>
            <div className="grid gap-4">
              {runningRentals.map((rental) => {
                const device = apiDevices.find((item) => item.id === rental.deviceId);
                const daysRemaining = getDaysRemaining(rental.endDate);

                return (
                  <article
                    className="grid gap-4 rounded border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[160px_1fr_auto]"
                    key={`running-${rental.id}`}
                  >
                    {device ? (
                      <img
                        alt={device.modelName}
                        className="h-36 w-full rounded object-cover"
                        src={device.imageUrl}
                      />
                    ) : null}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                        <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                        <StatusBadge value={rental.paymentStatus} />
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-brand-ink">
                        {device?.modelName ?? rental.deviceId}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {rental.orderType === "purchase"
                          ? "Purchase order"
                          : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`} -
                        {rental.handoverMethod === "delivery" ? " Delivery" : " Pickup"}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        {rental.orderType === "purchase"
                          ? "Staff will prepare delivery or pickup after verification."
                          : "Usage condition and security profile remain tracked during rental."}
                      </p>
                      {rental.orderType === "rental" ? (
                        <div className="mt-4 inline-flex items-center gap-2 rounded bg-blue-50 px-3 py-2 text-sm font-bold text-brand-blue">
                          <CalendarClock className="size-4" aria-hidden="true" />
                          {daysRemaining} hari tersisa
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-col justify-between gap-4 md:items-end">
                      <p className="text-xl font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                      <span className="rounded bg-blue-50 px-4 py-2 text-center text-sm font-bold text-brand-blue">
                        {rental.orderType === "purchase" ? "Purchase berjalan" : "Rental berjalan"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
        {activeTab === "all" && approvedRentals.length > 0 ? (
          <section className="mb-5 grid gap-4">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-blue">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Approved by staff
            </div>
            <div className="grid gap-4">
              {approvedRentals.map((rental) => {
                const device = apiDevices.find((item) => item.id === rental.deviceId);
                const daysRemaining = getDaysRemaining(rental.endDate);

                return (
                  <article
                    className="grid gap-4 rounded border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[160px_1fr_auto]"
                    key={`approved-${rental.id}`}
                  >
                    {device ? (
                      <img className="h-36 w-full rounded object-cover" src={device.imageUrl} alt={device.modelName} />
                    ) : null}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                        <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                        <StatusBadge value={rental.paymentStatus} />
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-brand-ink">
                        {device?.modelName ?? rental.deviceId}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {rental.orderType === "purchase"
                          ? "Purchase order"
                          : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`} -
                        {rental.handoverMethod === "delivery" ? " Delivery" : " Pickup"}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        {rental.orderType === "purchase"
                          ? "Staff approved this purchase. Fulfillment is waiting for handover."
                          : "Usage condition and security profile remain tracked during rental."}
                      </p>
                      {rental.orderType === "rental" ? (
                        <div className="mt-4 inline-flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                          <CalendarClock className="size-4" aria-hidden="true" />
                          {daysRemaining} hari tersisa
                        </div>
                      ) : null}
                    </div>
                    <div className="flex flex-col justify-between gap-4 md:items-end">
                      <p className="text-xl font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                      <span className="rounded bg-emerald-50 px-4 py-2 text-center text-sm font-bold text-emerald-700">
                        Approved by staff
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
        <section className="grid gap-4">
          {isLoading ? (
            <div className="rounded border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
              Loading bookings from API...
            </div>
          ) : null}
          {customerError || rentalsError ? (
            <div className="rounded border border-red-200 bg-red-50 p-6 font-semibold text-red-700">
              {customerError ?? rentalsError}
            </div>
          ) : null}
          {visibleRentals.map((rental) => {
            const device = apiDevices.find((item) => item.id === rental.deviceId);
            return (
              <article
                className="grid gap-4 rounded border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[160px_1fr_auto]"
                key={rental.id}
              >
                {device ? (
                  <img className="h-36 w-full rounded object-cover" src={device.imageUrl} alt={device.modelName} />
                ) : null}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                    <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                    <StatusBadge value={rental.paymentStatus} />
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-brand-ink">{device?.modelName}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {rental.orderType === "purchase"
                      ? "Purchase order"
                      : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`} -
                    {rental.handoverMethod === "delivery" ? " Delivery" : " Pickup"}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {rental.orderType === "purchase"
                      ? "Purchase order is handled through verification and fulfillment."
                      : "Usage condition and security profile remain tracked during rental."}
                  </p>
                  {rental.orderType === "rental" &&
                  (rental.status === "approved" || runningStatuses.includes(rental.status)) ? (
                    <div className="mt-4 inline-flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                      <CalendarClock className="size-4" aria-hidden="true" />
                      {getDaysRemaining(rental.endDate)} hari tersisa
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-col justify-between gap-4 md:items-end">
                  <p className="text-xl font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                  {rental.status === "completed" ? (
                    <button
                      className="flex items-center justify-center gap-2 rounded border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                      onClick={() => setReviewed((current) => [...current, rental.id])}
                      type="button"
                    >
                      {reviewed.includes(rental.id) ? (
                        <>
                          <Star className="size-4 fill-brand-gold text-brand-gold" aria-hidden="true" />
                          Review saved
                        </>
                      ) : (
                        <>
                          <MessageSquareText className="size-4" aria-hidden="true" />
                          Add review
                        </>
                      )}
                    </button>
                  ) : rental.status === "approved" ? (
                    <span className="rounded bg-emerald-50 px-4 py-2 text-center text-sm font-bold text-emerald-700">
                      Approved by staff
                    </span>
                  ) : runningStatuses.includes(rental.status) ? (
                    <span className="rounded bg-blue-50 px-4 py-2 text-center text-sm font-bold text-brand-blue">
                      {rental.orderType === "purchase" ? "Purchase berjalan" : "Rental berjalan"}
                    </span>
                  ) : rental.status === "rejected" ? (
                    <span className="rounded bg-red-50 px-4 py-2 text-center text-sm font-bold text-red-700">
                      Order rejected
                    </span>
                  ) : rental.status === "cancelled" ? (
                    <span className="rounded bg-orange-50 px-4 py-2 text-center text-sm font-bold text-orange-700">
                      Order cancelled
                    </span>
                  ) : (
                    <span className="rounded bg-slate-100 px-4 py-2 text-center text-sm font-bold text-slate-600">
                      Awaiting staff review
                    </span>
                  )}
                </div>
              </article>
            );
          })}
          {!isLoading && !customerError && !rentalsError && visibleRentals.length === 0 ? (
            <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
              No orders found for your account.
            </div>
          ) : null}
        </section>
      </main>
    </>
  );
}
