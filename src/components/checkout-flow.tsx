"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileUp, ShieldCheck, X } from "lucide-react";
import type { Device, OrderType } from "@/lib/types";
import { apiClient } from "@/lib/api-client";
import { useApi } from "@/hooks/use-api";
import { formatCurrency, getRentalDays } from "@/lib/utils";
import { isValidIndonesianPhone, normalizePhoneInput } from "@/lib/validators";

const maxKtpFileSize = 2 * 1024 * 1024;

export function CheckoutFlow({ device }: { device: Device }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [nik, setNik] = useState("");
  const [insurance, setInsurance] = useState(true);
  const [orderType, setOrderType] = useState<OrderType>("rental");
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("2026-05-01");
  const [endDate, setEndDate] = useState("2026-05-05");
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [ktpPreviewUrl, setKtpPreviewUrl] = useState<string | null>(null);
  const { data: customer, error: customerError } = useApi(() => apiClient.customers.me(), null, []);
  const hasPrefilledCustomer = useRef(false);

  const days = getRentalDays(startDate, endDate);
  const insuranceCost = orderType === "rental" && insurance ? 35000 * days : 0;
  const total = useMemo(
    () => (orderType === "purchase" ? device.salePrice : device.pricePerDay * days + insuranceCost),
    [days, device.pricePerDay, device.salePrice, insuranceCost, orderType],
  );
  const hasKtpDocument = Boolean(ktpFile || customer?.ktpImgUrl);
  const ktpFileError =
    ktpFile && ktpFile.size > maxKtpFileSize ? "KTP image must be 2 MB or smaller." : null;
  const isValid =
    fullName.trim().length > 2 &&
    isValidIndonesianPhone(phone) &&
    nik.trim().length >= 12 &&
    hasKtpDocument &&
    !ktpFileError;

  useEffect(() => {
    if (!customer || hasPrefilledCustomer.current) {
      return;
    }

    setFullName(customer.fullName ?? "");
    setPhone(customer.phone ?? "");
    setNik(customer.nikKtp ?? "");
    hasPrefilledCustomer.current = true;
  }, [customer]);

  useEffect(() => {
    if (!ktpFile || !ktpFile.type.startsWith("image/")) {
      setKtpPreviewUrl(null);
      return;
    }

    const nextPreview = URL.createObjectURL(ktpFile);
    setKtpPreviewUrl(nextPreview);
    return () => URL.revokeObjectURL(nextPreview);
  }, [ktpFile]);

  if (submitted) {
    return (
      <section className="rounded border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-3xl font-bold text-brand-ink">Order request submitted</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          Your payment and KTP verification are now marked as pending staff review in this
          frontend MVP. Internal staff can review the request from the operations console.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link className="rounded bg-brand-blue px-5 py-3 text-sm font-bold text-white" href="/bookings">
            View My Orders
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <form
        className="rounded border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={async (event) => {
          event.preventDefault();
          setSubmitError(null);
          if (isValid && customer) {
            try {
              if (ktpFile) {
                const upload = await apiClient.uploads.ktp(ktpFile);
                await apiClient.customers.updateKtp({
                  fullName,
                  ktpImgUrl: upload.url,
                  nikKtp: nik,
                  phone: normalizePhoneInput(phone),
                });
              }
              await apiClient.rentals.create({
                customerId: customer.id,
                deviceId: device.id,
                endDate,
                handoverMethod: "delivery",
                insurance,
                orderType,
                startDate,
                units: 1,
              });
              setSubmitted(true);
            } catch (caught) {
              setSubmitError(caught instanceof Error ? caught.message : "Failed to submit order");
            }
          }
        }}
      >
        <h1 className="text-2xl font-bold text-brand-ink sm:text-3xl">Checkout</h1>
        <p className="mt-2 text-slate-600">
          Choose rental or purchase, then submit identity details for manual KTP validation.
        </p>
        <div className="mt-6 grid gap-3 rounded bg-slate-50 p-2 sm:grid-cols-2">
          {(["rental", "purchase"] as OrderType[]).map((type) => (
            <button
              className={`rounded px-4 py-3 text-sm font-bold ${
                orderType === type ? "bg-brand-blue text-white" : "bg-white text-slate-700"
              } ${type === "purchase" && !device.sellable ? "cursor-not-allowed opacity-50" : ""}`}
              disabled={type === "purchase" && !device.sellable}
              key={type}
              onClick={() => setOrderType(type)}
              type="button"
            >
              {type === "purchase" ? "Buy item" : "Rent item"}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-bold text-slate-600">Full name</span>
            <input
              className="rounded border border-slate-200 px-3 py-3"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Customer name"
            />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-bold text-slate-600">Phone</span>
            <input
              className="rounded border border-slate-200 px-3 py-3"
              inputMode="numeric"
              value={phone}
              onChange={(event) => setPhone(normalizePhoneInput(event.target.value))}
              placeholder="Phone number"
            />
          </label>
          {orderType === "rental" ? (
            <>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Start date</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Return date</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
            </>
          ) : null}
          <label className="grid gap-2 sm:col-span-2">
            <span className="text-sm font-bold text-slate-600">NIK KTP or Passport number</span>
            <input
              className="rounded border border-slate-200 px-3 py-3"
              value={nik}
              onChange={(event) => setNik(event.target.value)}
              placeholder="Manual verification placeholder"
            />
          </label>
        </div>
        <div className="mt-5 rounded border border-dashed border-slate-300 bg-slate-50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <FileUp className="size-5 text-brand-blue" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-brand-ink">KTP upload placeholder</p>
              <p className="mt-1 text-sm text-slate-600">
                Select a KTP image. The app stores a temporary image preview in Postgres for staff
                review while encrypted object storage is still pending.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded bg-brand-blue px-4 py-2 text-sm font-bold text-white hover:bg-blue-700">
                  Choose KTP file
                  <input
                    accept="image/*"
                    className="sr-only"
                    type="file"
                    onChange={(event) => setKtpFile(event.target.files?.[0] ?? null)}
                  />
                </label>
                {customer?.ktpImgUrl && !ktpFile ? (
                  <span className="text-sm font-semibold text-emerald-700">Existing KTP image on file</span>
                ) : null}
              </div>
              {ktpFile ? (
                <div className="mt-4 rounded border border-slate-200 bg-white p-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold text-brand-ink">{ktpFile.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {(ktpFile.size / 1024).toFixed(1)} KB - {ktpFile.type || "Unknown type"}
                      </p>
                      {ktpFileError ? (
                        <p className="mt-2 text-xs font-bold text-brand-coral">{ktpFileError}</p>
                      ) : null}
                    </div>
                    <button
                      aria-label="Remove KTP file"
                      className="grid size-8 place-items-center rounded border border-slate-200 text-slate-500 hover:border-brand-coral hover:text-brand-coral"
                      onClick={() => setKtpFile(null)}
                      type="button"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  {ktpPreviewUrl ? (
                    <img
                      alt="KTP preview"
                      className="mt-3 max-h-52 w-full rounded object-contain"
                      src={ktpPreviewUrl}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {orderType === "rental" ? (
          <label className="mt-5 flex items-start gap-3 rounded bg-blue-50 p-4 text-sm text-slate-700">
            <input
              checked={insurance}
              className="mt-1"
              type="checkbox"
              onChange={(event) => setInsurance(event.target.checked)}
            />
            <span>
              <strong className="text-brand-ink">Add item protection</strong>
              <br />
              IDR 35,000 per day for additional accidental damage handling.
            </span>
          </label>
        ) : null}
        {!isValid ? (
          <p className="mt-4 text-sm font-semibold text-brand-coral">
            Fill name, phone number, identity number, and KTP document to submit the order.
          </p>
        ) : null}
        {customerError ? (
          <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {customerError}
          </p>
        ) : null}
        {submitError ? (
          <p className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
            {submitError}
          </p>
        ) : null}
        <button
          className="mt-6 w-full rounded bg-brand-blue px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          disabled={!isValid || !customer}
          type="submit"
        >
          Submit {orderType === "purchase" ? "purchase" : "rental"} request
        </button>
      </form>
      <aside className="h-fit rounded border border-slate-200 bg-white p-6 shadow-sm">
        <img className="h-44 w-full rounded object-cover sm:h-52 lg:h-44" src={device.imageUrl} alt={device.modelName} />
        <h2 className="mt-4 text-xl font-bold text-brand-ink">{device.modelName}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {device.category} - {device.storageGb > 0 ? `${device.storageGb} GB, ` : ""}
          {device.color}, Grade {device.physicalGrade}
        </p>
        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 text-sm">
          <p className="flex justify-between">
            <span>{orderType === "purchase" ? "Order type" : "Rental days"}</span>
            <strong>{orderType === "purchase" ? "Purchase" : days}</strong>
          </p>
          <p className="flex justify-between">
            <span>{orderType === "purchase" ? "Sale price" : "Daily price"}</span>
            <strong>{formatCurrency(orderType === "purchase" ? device.salePrice : device.pricePerDay)}</strong>
          </p>
          {orderType === "rental" ? (
            <p className="flex justify-between">
              <span>Protection</span>
              <strong>{formatCurrency(insuranceCost)}</strong>
            </p>
          ) : null}
          <p className="flex justify-between border-t border-slate-100 pt-3 text-lg">
            <span>Total</span>
            <strong>{formatCurrency(total)}</strong>
          </p>
        </div>
        <p className="mt-5 flex items-start gap-2 rounded bg-slate-50 p-3 text-sm text-slate-600">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-teal" aria-hidden="true" />
          Security, payment, and KTP verification statuses are tracked through the order workflow.
        </p>
      </aside>
    </section>
  );
}
