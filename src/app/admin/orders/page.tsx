"use client";

import { useState } from "react";
import { Check, FileText, X } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatCurrency, formatDate, orderTypeLabel, rentalStatusLabel } from "@/lib/utils";
import type { Customer, RentalStatus } from "@/lib/types";

const activeOrderStatuses: RentalStatus[] = ["handover", "active", "overdue"];

function isKtpImage(value?: string) {
  if (!value) {
    return false;
  }

  return value.startsWith("data:image/") || value.startsWith("/uploads/ktp/");
}

function getKtpDisplay(value?: string) {
  if (!value) {
    return "No KTP document submitted";
  }

  if (isKtpImage(value)) {
    return "KTP image submitted";
  }

  if (!value.startsWith("ktp-placeholder://")) {
    return value;
  }

  const parsed = new URL(value);
  const name = decodeURIComponent(parsed.hostname);
  const size = Number(parsed.searchParams.get("size") ?? 0);
  const type = parsed.searchParams.get("type") ?? "unknown";
  const uploadedAt = parsed.searchParams.get("uploadedAt");
  const sizeLabel = size ? `${(size / 1024).toFixed(1)} KB` : "unknown size";
  return `${name} - ${sizeLabel} - ${type}${uploadedAt ? ` - ${formatDate(uploadedAt)}` : ""}`;
}

export default function OrdersPage() {
  const { data: rentals, error, isLoading, setData: setRentals } = useApi(
    () => apiClient.rentals.list(),
    [],
    [],
  );
  const { data: apiDevices } = useApi(() => apiClient.devices.list(), [], []);
  const { data: apiCustomers } = useApi(() => apiClient.customers.list(), [], []);
  const [toast, setToast] = useState("Review KTP and payment status before approval.");
  const [selectedKtpCustomer, setSelectedKtpCustomer] = useState<Customer | null>(null);
  const pendingRentals = rentals.filter((rental) => rental.status === "pending_verification");
  const handoverQueueRentals = rentals.filter((rental) => rental.status === "approved");
  const activeOrderRentals = rentals.filter((rental) => activeOrderStatuses.includes(rental.status));
  const visibleRentals = [...pendingRentals, ...handoverQueueRentals];

  async function setRentalStatus(id: string, status: RentalStatus) {
    setRentals((current) => current.filter((rental) => rental.id !== id));
    await apiClient.rentals.update(id, { status });
    setToast(`Order ${id} moved to ${rentalStatusLabel(status)} and removed from active queue.`);
  }

  async function cancelRental(id: string) {
    const confirmed = window.confirm("Cancel order ini karena customer batal sewa/beli?");

    if (!confirmed) {
      return;
    }

    setRentals((current) => current.filter((rental) => rental.id !== id));
    await apiClient.rentals.update(id, { paymentStatus: "refunded", status: "cancelled" });
    setToast(`Order ${id} cancelled and removed from active order management.`);
  }

  return (
    <AdminShell
      title="Orders and verification"
      subtitle="Approve or reject rental and purchase requests after manual KTP validation, payment review, and fulfillment confirmation."
    >
      {error ? (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      <div className="mb-4 rounded border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-600 shadow-sm">
        {toast} Verification queue: {visibleRentals.length} order. Active orders: {activeOrderRentals.length}.
      </div>
      <section className="grid gap-4">
        {isLoading ? (
          <div className="rounded border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
            Loading orders from API...
          </div>
        ) : null}
        {visibleRentals.map((rental) => {
          const device = apiDevices.find((item) => item.id === rental.deviceId);
          const customer = apiCustomers.find((item) => item.id === rental.customerId);
          return (
            <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={rental.id}>
              <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                    <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                    <StatusBadge value={rental.paymentStatus} />
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-brand-ink">{device?.modelName}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {customer?.fullName} -{" "}
                    {rental.orderType === "purchase"
                      ? "Purchase order"
                      : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`}
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">KTP</p>
                      <p className="mt-1 font-bold text-brand-ink">
                        {rental.status === "pending_verification"
                          ? customer?.isVerified
                            ? "Verified"
                            : "Needs review"
                          : "Reviewed"}
                      </p>
                    </div>
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Payment</p>
                      <p className="mt-1 font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                    </div>
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Handover</p>
                      <p className="mt-1 font-bold capitalize text-brand-ink">
                        {rental.orderType === "purchase" ? "Fulfillment" : rental.handoverMethod}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-2">
                  <button
                    className="flex items-center justify-center gap-2 rounded border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700"
                    disabled={!customer}
                    onClick={() => customer && setSelectedKtpCustomer(customer)}
                    type="button"
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    Verifikasi KTP
                  </button>
                  {rental.status === "pending_verification" ? (
                    <>
                      <button
                        className="flex items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-bold text-white"
                        onClick={() => setRentalStatus(rental.id, "approved")}
                        type="button"
                      >
                        <Check className="size-4" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        className="flex items-center justify-center gap-2 rounded bg-rose-600 px-4 py-2 text-sm font-bold text-white"
                        onClick={() => setRentalStatus(rental.id, "rejected")}
                        type="button"
                      >
                        <X className="size-4" aria-hidden="true" />
                        Reject
                      </button>
                    </>
                  ) : null}
                  {rental.status === "approved" ? (
                    <>
                      <button
                        className="flex items-center justify-center gap-2 rounded bg-brand-blue px-4 py-2 text-sm font-bold text-white"
                        onClick={() => setRentalStatus(rental.id, "handover")}
                        type="button"
                      >
                        <Check className="size-4" aria-hidden="true" />
                        {rental.orderType === "purchase" ? "Confirm fulfillment" : "Confirm handover"}
                      </button>
                      <button
                        className="flex items-center justify-center gap-2 rounded bg-orange-600 px-4 py-2 text-sm font-bold text-white"
                        onClick={() => cancelRental(rental.id)}
                        type="button"
                      >
                        <X className="size-4" aria-hidden="true" />
                        Cancel order
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
        {!isLoading && visibleRentals.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            No active order needs approval or handover right now.
          </div>
        ) : null}
      </section>
      <section className="mt-6 grid gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Kelola order aktif</p>
            <h2 className="mt-1 text-xl font-bold text-brand-ink">Order yang sedang berjalan</h2>
            <p className="mt-1 text-sm text-slate-600">
              Cancel order bila customer batal menyewa atau membeli setelah masuk proses fulfillment.
            </p>
          </div>
          <p className="text-sm font-bold text-brand-blue">{activeOrderRentals.length} order aktif</p>
        </div>
        {activeOrderRentals.map((rental) => {
          const device = apiDevices.find((item) => item.id === rental.deviceId);
          const customer = apiCustomers.find((item) => item.id === rental.customerId);

          return (
            <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={`active-${rental.id}`}>
              <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={rental.status} label={rentalStatusLabel(rental.status)} />
                    <StatusBadge value={rental.orderType} label={orderTypeLabel(rental.orderType)} />
                    <StatusBadge value={rental.paymentStatus} />
                  </div>
                  <h3 className="mt-3 text-xl font-bold text-brand-ink">{device?.modelName ?? rental.deviceId}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {customer?.fullName ?? rental.customerId} -{" "}
                    {rental.orderType === "purchase"
                      ? "Purchase order"
                      : `${formatDate(rental.startDate)} to ${formatDate(rental.endDate)}`}
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Customer</p>
                      <p className="mt-1 font-bold text-brand-ink">{customer?.phone || "-"}</p>
                    </div>
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Payment</p>
                      <p className="mt-1 font-bold text-brand-ink">{formatCurrency(rental.totalCost)}</p>
                    </div>
                    <div className="rounded bg-slate-50 p-3">
                      <p className="text-xs font-bold uppercase text-slate-500">Handover</p>
                      <p className="mt-1 font-bold capitalize text-brand-ink">
                        {rental.orderType === "purchase" ? "Fulfillment" : rental.handoverMethod}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-2">
                  <button
                    className="flex items-center justify-center gap-2 rounded border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700"
                    disabled={!customer}
                    onClick={() => customer && setSelectedKtpCustomer(customer)}
                    type="button"
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    Verifikasi KTP
                  </button>
                  <button
                    className="flex items-center justify-center gap-2 rounded bg-orange-600 px-4 py-2 text-sm font-bold text-white"
                    onClick={() => cancelRental(rental.id)}
                    type="button"
                  >
                    <X className="size-4" aria-hidden="true" />
                    Cancel order
                  </button>
                </div>
              </div>
            </article>
          );
        })}
        {!isLoading && activeOrderRentals.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
            Belum ada order aktif yang perlu dikelola.
          </div>
        ) : null}
      </section>
      {selectedKtpCustomer ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <section className="w-full max-w-3xl rounded border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">KTP document</p>
                <h2 className="mt-1 text-xl font-bold text-brand-ink">{selectedKtpCustomer.fullName}</h2>
              </div>
              <button
                className="grid size-9 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-coral hover:text-brand-coral"
                onClick={() => setSelectedKtpCustomer(null)}
                type="button"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            {isKtpImage(selectedKtpCustomer.ktpImgUrl) ? (
              <div className="mt-5 overflow-hidden rounded border border-slate-200 bg-slate-100">
                <img
                  alt={`KTP ${selectedKtpCustomer.fullName}`}
                  className="max-h-[65vh] w-full object-contain"
                  src={selectedKtpCustomer.ktpImgUrl}
                />
              </div>
            ) : (
              <div className="mt-5 rounded border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm font-semibold text-slate-500">
                Gambar KTP belum tersedia untuk order ini.
              </div>
            )}
            <div className="mt-5 grid gap-3 rounded bg-slate-50 p-4 text-sm text-slate-700">
              <p>
                <span className="font-bold text-brand-ink">NIK:</span> {selectedKtpCustomer.nikKtp}
              </p>
              <p className="break-words">
                <span className="font-bold text-brand-ink">Document:</span>{" "}
                {getKtpDisplay(selectedKtpCustomer.ktpImgUrl)}
              </p>
              <p>
                <span className="font-bold text-brand-ink">Status:</span>{" "}
                {selectedKtpCustomer.isVerified ? "Verified" : "Needs staff review"}
              </p>
            </div>
            <button
              className="mt-5 w-full rounded bg-brand-blue px-4 py-3 text-sm font-bold text-white"
              onClick={() => setSelectedKtpCustomer(null)}
              type="button"
            >
              Close
            </button>
          </section>
        </div>
      ) : null}
    </AdminShell>
  );
}
