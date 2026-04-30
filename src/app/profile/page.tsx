"use client";

import { useEffect, useState } from "react";
import { FileUp, Phone, Save, ShieldCheck, Smartphone, Star, User, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { isValidIndonesianPhone, normalizePhoneInput } from "@/lib/validators";

const maxKtpFileSize = 2 * 1024 * 1024;

function isKtpImage(value?: string) {
  return Boolean(value?.startsWith("data:image/") || value?.startsWith("/uploads/ktp/"));
}

export default function ProfilePage() {
  const { data: customer, error, setData: setCustomer } = useApi(() => apiClient.customers.me(), null, []);
  const { data: rentals } = useApi(
    () => (customer ? apiClient.rentals.list({ customerId: customer.id }) : Promise.resolve([])),
    [],
    [customer?.id],
  );
  const [phoneDraft, setPhoneDraft] = useState("");
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [ktpPreviewUrl, setKtpPreviewUrl] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const isPhoneValid = isValidIndonesianPhone(phoneDraft);
  const ktpFileError =
    ktpFile && ktpFile.size > maxKtpFileSize ? "Ukuran gambar KTP maksimal 2 MB." : null;

  useEffect(() => {
    if (customer) {
      setPhoneDraft(customer.phone ?? "");
    }
  }, [customer]);

  useEffect(() => {
    if (!ktpFile) {
      setKtpPreviewUrl(null);
      return;
    }

    const nextPreview = URL.createObjectURL(ktpFile);
    setKtpPreviewUrl(nextPreview);
    return () => URL.revokeObjectURL(nextPreview);
  }, [ktpFile]);

  async function savePhone() {
    setSaveError(null);
    setToast("");

    const phone = normalizePhoneInput(phoneDraft);
    if (!isValidIndonesianPhone(phone)) {
      setSaveError("Nomor telepon tidak valid.");
      return;
    }

    try {
      const updated = await apiClient.customers.updateProfile({ phone });
      setCustomer(updated);
      setPhoneDraft(updated.phone);
      setToast("Nomor telepon tersimpan dan akan otomatis dipakai saat checkout.");
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Gagal menyimpan nomor telepon.");
    }
  }

  async function saveKtpImage() {
    if (!ktpFile || ktpFileError) {
      return;
    }

    setSaveError(null);
    setToast("");

    try {
      const upload = await apiClient.uploads.ktp(ktpFile);
      const updated = await apiClient.customers.updateProfile({ ktpImgUrl: upload.url });
      setCustomer(updated);
      setKtpFile(null);
      setToast("Gambar KTP tersimpan dan bisa dilihat oleh admin saat verifikasi order.");
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Gagal menyimpan gambar KTP.");
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Customer account</p>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl">Profile</h1>
          <p className="mt-2 text-slate-600">Identity and verification summary loaded from the API.</p>
        </div>
        {error ? (
          <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        ) : null}
        {toast ? (
          <div className="mb-5 rounded border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-700">
            {toast}
          </div>
        ) : null}
        <section className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <article className="rounded border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid size-16 place-items-center rounded-full bg-brand-blue text-xl font-bold text-white">
              {(customer?.fullName ?? "User").slice(0, 1)}
            </span>
            <h2 className="mt-4 text-xl font-bold text-brand-ink">{customer?.fullName ?? "Loading..."}</h2>
            <p className="mt-1 text-sm text-slate-600">{customer?.email ?? "Waiting for API"}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Phone className="size-4 text-brand-blue" aria-hidden="true" />
              {customer?.phone || "Nomor telepon belum diisi"}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {customer?.isVerified ? "Verified KTP" : "KTP review needed"}
            </p>
          </article>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total rentals", value: String(rentals.length), icon: Smartphone },
              { label: "Service rating", value: "4.9", icon: Star },
              { label: "Credit score", value: String(customer?.creditScore ?? 0), icon: User },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={item.label}>
                  <Icon className="size-5 text-brand-blue" aria-hidden="true" />
                  <p className="mt-4 text-2xl font-bold text-brand-ink">{item.value}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.label}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="mt-5 rounded border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Contact details</p>
              <h2 className="mt-2 text-xl font-bold text-brand-ink">Nomor telepon checkout</h2>
              <p className="mt-2 text-sm text-slate-600">
                Nomor ini akan otomatis mengisi form checkout saat kamu reservasi unit.
              </p>
            </div>
            <div className="grid w-full gap-3 lg:max-w-xl lg:grid-cols-[1fr_auto]">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Nomor telepon</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  inputMode="numeric"
                  placeholder="Nomor telepon"
                  type="tel"
                  value={phoneDraft}
                  onChange={(event) => setPhoneDraft(normalizePhoneInput(event.target.value))}
                />
              </label>
              <button
                className="flex h-12 items-center justify-center gap-2 rounded bg-brand-blue px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300 lg:self-end"
                disabled={!customer || !isPhoneValid}
                onClick={savePhone}
                type="button"
              >
                <Save className="size-4" aria-hidden="true" />
                Save
              </button>
            </div>
          </div>
          {!isPhoneValid && phoneDraft ? (
            <p className="mt-3 text-sm font-semibold text-brand-coral">
              Nomor telepon tidak valid.
            </p>
          ) : null}
          {saveError ? (
            <p className="mt-3 rounded border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {saveError}
            </p>
          ) : null}
        </section>
        <section className="mt-5 rounded border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Identity document</p>
              <h2 className="mt-2 text-xl font-bold text-brand-ink">Upload gambar KTP</h2>
              <p className="mt-2 text-sm text-slate-600">
                Gambar ini dipakai admin untuk verifikasi order aktif.
              </p>
            </div>
            <div className="w-full lg:max-w-xl">
              <div className="rounded border border-dashed border-slate-300 bg-slate-50 p-4">
                {isKtpImage(customer?.ktpImgUrl) && !ktpFile ? (
                  <img
                    alt="KTP tersimpan"
                    className="mb-4 max-h-56 w-full rounded object-contain"
                    src={customer?.ktpImgUrl}
                  />
                ) : null}
                {ktpPreviewUrl ? (
                  <img
                    alt="Preview KTP baru"
                    className="mb-4 max-h-56 w-full rounded object-contain"
                    src={ktpPreviewUrl}
                  />
                ) : null}
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-2 rounded bg-brand-blue px-4 py-2 text-sm font-bold text-white">
                    <FileUp className="size-4" aria-hidden="true" />
                    Pilih gambar
                    <input
                      accept="image/*"
                      className="sr-only"
                      type="file"
                      onChange={(event) => setKtpFile(event.target.files?.[0] ?? null)}
                    />
                  </label>
                  {ktpFile ? (
                    <button
                      className="flex items-center gap-2 rounded border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700"
                      onClick={() => setKtpFile(null)}
                      type="button"
                    >
                      <X className="size-4" aria-hidden="true" />
                      Hapus pilihan
                    </button>
                  ) : null}
                  <button
                    className="rounded bg-brand-blue px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                    disabled={!ktpFile || Boolean(ktpFileError)}
                    onClick={saveKtpImage}
                    type="button"
                  >
                    Simpan KTP
                  </button>
                </div>
                {ktpFile ? (
                  <p className="mt-3 break-words text-sm font-semibold text-slate-700">{ktpFile.name}</p>
                ) : null}
                {ktpFileError ? (
                  <p className="mt-3 text-sm font-semibold text-brand-coral">{ktpFileError}</p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
