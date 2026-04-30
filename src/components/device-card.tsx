import Link from "next/link";
import { Activity, MapPin, ShieldCheck, Star } from "lucide-react";
import type { Device } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export function DeviceCard({ device }: { device: Device }) {
  return (
    <article className="grid overflow-hidden rounded border border-slate-200 bg-white shadow-sm md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr]">
      <div className="relative h-56 overflow-hidden bg-slate-200 sm:h-64 md:h-auto md:min-h-full">
        <img className="h-full w-full object-cover" src={device.imageUrl} alt={device.modelName} />
        <div className="absolute left-3 top-3">
          <StatusBadge value={device.status} />
        </div>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-500">
              <MapPin className="size-4" aria-hidden="true" />
              {device.location}
            </p>
            <h2 className="mt-1 text-xl font-bold text-brand-ink sm:text-2xl">{device.modelName}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {device.category} - {device.storageGb > 0 ? `${device.storageGb} GB, ` : ""}
              {device.color}, Grade {device.physicalGrade}
            </p>
          </div>
          <div className="rounded bg-brand-blue px-3 py-2 text-center text-white">
            <div className="flex items-center justify-center gap-1 text-sm font-bold">
              <Star className="size-4 fill-white" aria-hidden="true" />
              {device.rating}
            </div>
            <p className="text-xs">{device.reviewCount} reviews</p>
          </div>
        </div>
        <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
          <span className="flex items-center gap-2 rounded bg-slate-50 px-3 py-2">
            <Activity className="size-4 text-emerald-600" aria-hidden="true" />
            {device.batteryHealth}% health
          </span>
          <span className="flex items-center gap-2 rounded bg-slate-50 px-3 py-2">
            <ShieldCheck className="size-4 text-brand-teal" aria-hidden="true" />
            Security {device.mdmProfileLocked ? "Locked" : "Review"}
          </span>
          <span className="rounded bg-slate-50 px-3 py-2">{device.stock} available stock</span>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="grid gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rent or buy</p>
            <p className="text-2xl font-bold text-brand-ink">{formatCurrency(device.pricePerDay)}</p>
            <p className="text-sm text-slate-500">per day rental</p>
            {device.sellable ? (
              <p className="text-sm font-bold text-emerald-700">Buy for {formatCurrency(device.salePrice)}</p>
            ) : null}
          </div>
          <Link
            href={`/devices/${device.id}`}
            className="w-full rounded bg-brand-blue px-5 py-3 text-center text-sm font-bold text-white hover:bg-blue-700 sm:w-auto"
          >
            See Availability
          </Link>
        </div>
      </div>
    </article>
  );
}
