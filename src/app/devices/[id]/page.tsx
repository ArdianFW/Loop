"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, CheckCircle2, MapPin, ShieldCheck, Star } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";

export default function DeviceDetailPage() {
  const params = useParams<{ id: string }>();
  const deviceId = params.id;
  const { data: device, error, isLoading } = useApi(() => apiClient.devices.get(deviceId), null, [deviceId]);
  const { data: deviceReviews } = useApi(() => apiClient.reviews.list(deviceId), [], [deviceId]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <Link className="text-sm font-bold text-brand-blue" href="/search">
          Back to search results
        </Link>
        {isLoading ? (
          <section className="mt-5 rounded border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">
            Loading device from API...
          </section>
        ) : null}
        {error ? (
          <section className="mt-5 rounded border border-red-200 bg-red-50 p-8 font-semibold text-red-700">
            {error}
          </section>
        ) : null}
        {device ? (
          <>
            <div className="mb-5 mt-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-brand-ink sm:text-3xl">{device.modelName}</h1>
                <p className="mt-2 flex items-center gap-2 text-slate-600">
                  <MapPin className="size-4" aria-hidden="true" />
                  {device.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge value={device.status} />
                <StatusBadge value={device.findMyStatus} />
              </div>
            </div>
            <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="overflow-hidden rounded border border-slate-200 bg-white shadow-sm">
                <img
                  className="h-72 w-full object-cover sm:h-96 lg:h-[440px]"
                  src={device.imageUrl}
                  alt={device.modelName}
                />
              </div>
              <aside className="rounded border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-wide text-slate-500">Rent or buy</p>
                <p className="mt-2 text-3xl font-bold text-brand-ink">{formatCurrency(device.pricePerDay)}</p>
                <p className="mt-1 text-sm text-slate-600">per day rental</p>
                {device.sellable ? (
                  <p className="mt-3 rounded bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                    Buy this item for {formatCurrency(device.salePrice)}
                  </p>
                ) : null}
                <p className="mt-3 text-sm text-slate-600">Full payment goes directly to Loop company account.</p>
                <div className="mt-5 grid gap-3 text-sm text-slate-700">
                  <span className="flex items-center gap-2 rounded bg-slate-50 p-3">
                    <Star className="size-4 fill-brand-gold text-brand-gold" aria-hidden="true" />
                    {device.rating} rating from {device.reviewCount} customers
                  </span>
                  <span className="flex items-center gap-2 rounded bg-slate-50 p-3">
                    <Activity className="size-4 text-emerald-600" aria-hidden="true" />
                    {device.batteryHealth}% asset health, Grade {device.physicalGrade}
                  </span>
                  <span className="flex items-center gap-2 rounded bg-slate-50 p-3">
                    <ShieldCheck className="size-4 text-brand-teal" aria-hidden="true" />
                    Security profile {device.mdmProfileLocked ? "locked and active" : "needs staff review"}
                  </span>
                </div>
                <Link
                  className="mt-6 block rounded bg-brand-blue px-5 py-3 text-center text-sm font-bold text-white hover:bg-blue-700"
                  href={`/checkout/${device.id}`}
                >
                  Continue to checkout
                </Link>
              </aside>
            </section>
            <section className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
              <article className="rounded border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-brand-ink">Item, rental, and sale policy</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    `Category ${device.category}`,
                    device.storageGb > 0 ? `Storage ${device.storageGb} GB` : `Spec ${device.color}`,
                    `Kit ${device.color}`,
                    "Usage condition logged before handover",
                    "Late return fines apply",
                    device.sellable ? "Available for direct purchase" : "Rental only",
                    "KTP verification required",
                  ].map((item) => (
                    <p className="flex items-center gap-2 text-sm font-semibold text-slate-700" key={item}>
                      <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
                      {item}
                    </p>
                  ))}
                </div>
              </article>
              <article className="rounded border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-brand-ink">Security assurance</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  This unit is loaded from the API with current security lock and tracking status.
                </p>
              </article>
            </section>
            <section className="mt-6 rounded border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-brand-ink">Customer reviews</h2>
              <div className="mt-5 grid gap-4">
                {deviceReviews.map((review) => (
                  <article className="rounded bg-slate-50 p-4" key={review.id}>
                    <div className="flex items-center gap-2 text-brand-gold">
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star className="size-4 fill-current" aria-hidden="true" key={index} />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-700">{review.comment}</p>
                    {review.responseFromAdmin ? (
                      <p className="mt-3 rounded bg-white p-3 text-sm text-slate-600">
                        Admin response: {review.responseFromAdmin}
                      </p>
                    ) : null}
                  </article>
                ))}
                {deviceReviews.length === 0 ? (
                  <p className="rounded bg-slate-50 p-4 text-sm text-slate-600">No reviews found in the API.</p>
                ) : null}
              </div>
            </section>
          </>
        ) : null}
      </main>
    </>
  );
}
