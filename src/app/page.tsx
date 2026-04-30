"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck, Star, Truck } from "lucide-react";
import { DeviceCard } from "@/components/device-card";
import { SearchPanel } from "@/components/search-panel";
import { SiteHeader } from "@/components/site-header";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";

export default function HomePage() {
  const { data: devices, error, isLoading } = useApi(
    () => apiClient.devices.list({ availableOnly: true }),
    [],
    [],
  );
  const featuredDevices = devices.filter((device) => device.status === "available").slice(0, 2);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-brand-ink text-white">
          <div className="page-shell grid min-h-0 items-center gap-8 pb-14 pt-8 sm:pb-16 sm:pt-10 lg:min-h-[520px] lg:grid-cols-[0.95fr_1.05fr] lg:pb-24">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wide text-brand-gold">
                Direct Equipment Rental and Sales
              </p>
              <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                Rent or buy phones, cameras, drones, laptops, projectors, and more with verified inventory.
              </h1>
              <p className="mt-5 text-lg text-blue-100">
                Search by location, dates, item type, and stock. Every unit is owned by Loop,
                verified by operations, and tracked through internal security controls.
              </p>
              <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold text-blue-50">
                {["Manual KTP check", "Full payment tracking", "Asset tracking"].map((item) => (
                  <span className="flex items-center gap-2 rounded bg-white/10 px-3 py-2" key={item}>
                    <CheckCircle2 className="size-4 text-brand-gold" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded border border-white/15 bg-white/8">
              <img
                className="h-64 w-full object-cover sm:h-80 lg:h-[420px]"
                src="https://images.unsplash.com/photo-1496171367470-9ed9a91ea931?auto=format&fit=crop&w=1400&q=80"
                alt="Premium rental equipment"
              />
            </div>
          </div>
        </section>
        <section className="page-shell pb-10 pt-4 sm:pb-12 lg:-mt-12 lg:pt-0">
          <SearchPanel />
        </section>
        <section className="page-shell grid gap-6 pb-12 md:grid-cols-3">
          {[
            {
              title: "Central inventory",
              detail: "All units are owned and operated by Loop, without external vendors.",
              icon: Truck,
            },
            {
              title: "Manual verification",
              detail: "Staff review customer documents before each rental or purchase is confirmed.",
              icon: ShieldCheck,
            },
            {
              title: "Direct payment",
              detail: "Order totals are paid directly to the company account with status tracking.",
              icon: CreditCard,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={item.title}>
                <span className="grid size-11 place-items-center rounded bg-blue-50 text-brand-blue">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-brand-ink">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
              </article>
            );
          })}
        </section>
        <section className="page-shell pb-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Top rated</p>
              <h2 className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl">
                Available premium units
              </h2>
            </div>
            <Link className="flex items-center gap-2 font-bold text-brand-blue" href="/search">
              View all results <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5">
            {featuredDevices.map((device) => (
              <DeviceCard device={device} key={device.id} />
            ))}
            {isLoading ? (
              <div className="rounded border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
                Loading available units from API...
              </div>
            ) : null}
            {error ? (
              <div className="rounded border border-red-200 bg-red-50 p-6 font-semibold text-red-700">
                {error}
              </div>
            ) : null}
            {!isLoading && !error && featuredDevices.length === 0 ? (
              <div className="rounded border border-dashed border-slate-300 bg-white p-6 text-slate-600">
                No available units found in the API.
              </div>
            ) : null}
          </div>
        </section>
        <section className="bg-white py-10">
          <div className="page-shell grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-blue">
                <Star className="size-4 fill-brand-blue" aria-hidden="true" />
                Service rating
              </p>
              <h2 className="mt-2 text-2xl font-bold text-brand-ink">
                Built for reliable rentals and direct sales, not marketplace guesswork.
              </h2>
              <p className="mt-2 max-w-3xl text-slate-600">
                Reviews, audit status, payment state, and item tracking appear in one focused
                frontend MVP so customer and internal workflows can be validated early.
              </p>
            </div>
            <Link
              className="rounded bg-brand-ink px-5 py-3 text-center text-sm font-bold text-white hover:bg-slate-800"
              href="/search"
            >
              Browse Units
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
