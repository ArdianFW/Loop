"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { DeviceCard } from "@/components/device-card";
import { SearchPanel, type SearchState } from "@/components/search-panel";
import { SiteHeader } from "@/components/site-header";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";

const defaultSearch: SearchState = {
  location: "",
  startDate: "2026-05-01",
  endDate: "2026-05-05",
  model: "Any item",
  units: 1,
};

const categories = ["All categories", "Smartphone", "Camera", "Drone", "Laptop", "Projector", "Game Console"];

export default function SearchPage() {
  const [search, setSearch] = useState<SearchState>(defaultSearch);
  const [searchPanelKey, setSearchPanelKey] = useState(0);
  const [maxPrice, setMaxPrice] = useState(320000);
  const [orderMode, setOrderMode] = useState<"all" | "rental" | "purchase">("all");
  const [category, setCategory] = useState("All categories");
  const [availableOnly, setAvailableOnly] = useState(true);
  const { data: apiDevices, error, isLoading } = useApi(
    () => apiClient.devices.list({ availableOnly: false }),
    [],
    [],
  );

  const filteredDevices = useMemo(() => {
    return apiDevices.filter((device) => {
      const matchesModel =
        search.model === "Any item" || device.modelName === search.model || device.category === search.model;
      const matchesCategory = category === "All categories" || device.category === category;
      const matchesPrice =
        orderMode === "purchase" ? device.salePrice <= maxPrice * 45 : device.pricePerDay <= maxPrice;
      const matchesMode = orderMode !== "purchase" || device.sellable;
      const matchesStock = !availableOnly || (device.status === "available" && device.stock >= search.units);
      const matchesLocation =
        search.location.trim().length === 0 ||
        device.location.toLowerCase().includes(search.location.toLowerCase().split(" ")[0]);
      return (
        matchesModel &&
        matchesCategory &&
        matchesPrice &&
        matchesMode &&
        matchesStock &&
        matchesLocation
      );
    });
  }, [apiDevices, availableOnly, category, maxPrice, orderMode, search]);

  function resetFilters() {
    setSearch(defaultSearch);
    setSearchPanelKey((current) => current + 1);
    setMaxPrice(320000);
    setCategory("All categories");
    setAvailableOnly(true);
    setOrderMode("all");
  }

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Search inventory</p>
          <h1 className="mt-2 text-3xl font-bold text-brand-ink">Find items to rent or buy</h1>
          <p className="mt-2 text-slate-600">
            Filter real-time inventory by order mode, category, price, and available stock.
          </p>
        </div>
        <SearchPanel compact key={searchPanelKey} onSearch={setSearch} />
        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit rounded border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-brand-ink">
              <SlidersHorizontal className="size-5" aria-hidden="true" />
              Filters
            </h2>
            <div className="mt-5 grid gap-5">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Order mode</span>
                <select
                  className="rounded border border-slate-200 bg-white px-3 py-2 text-sm"
                  value={orderMode}
                  onChange={(event) => setOrderMode(event.target.value as "all" | "rental" | "purchase")}
                >
                  <option value="all">Rent or buy</option>
                  <option value="rental">Rental only</option>
                  <option value="purchase">Purchase only</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Category</span>
                <select
                  className="rounded border border-slate-200 bg-white px-3 py-2 text-sm"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">
                  {orderMode === "purchase" ? "Max sale price" : "Max daily rental price"}
                </span>
                <input
                  min={orderMode === "purchase" ? 1000000 : 120000}
                  max={orderMode === "purchase" ? 15000000 : 320000}
                  step={orderMode === "purchase" ? 500000 : 10000}
                  type="range"
                  value={orderMode === "purchase" ? Math.min(maxPrice * 45, 15000000) : maxPrice}
                  onChange={(event) =>
                    setMaxPrice(
                      orderMode === "purchase"
                        ? Math.round(Number(event.target.value) / 45)
                        : Number(event.target.value),
                    )
                  }
                />
                <span className="text-sm text-slate-500">
                  Up to IDR {(orderMode === "purchase" ? maxPrice * 45 : maxPrice).toLocaleString("id-ID")}
                </span>
              </label>
              <label className="flex items-center gap-3 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                <input
                  checked={availableOnly}
                  type="checkbox"
                  onChange={(event) => setAvailableOnly(event.target.checked)}
                />
                Cukup untuk jumlah unit
              </label>
              <p className="rounded bg-blue-50 p-3 text-sm font-semibold leading-6 text-blue-900">
                Available stock sudah otomatis dikurangi order yang pending, approved, handover, active,
                dan overdue.
              </p>
              <button
                className="rounded border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                onClick={resetFilters}
                type="button"
              >
                Reset filters
              </button>
            </div>
          </aside>
          <section className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold text-brand-ink">
                {isLoading
                  ? "Loading units..."
                  : `${filteredDevices.length} matching ${availableOnly ? "available " : ""}units`}
              </p>
              <select className="rounded border border-slate-200 bg-white px-3 py-2 text-sm">
                <option>Sort by recommended</option>
                <option>Lowest price first</option>
                <option>Highest rating first</option>
              </select>
            </div>
            <div className="grid gap-5">
              {filteredDevices.map((device) => (
                <DeviceCard device={device} key={device.id} />
              ))}
              {error ? (
                <div className="rounded border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                  {error}
                </div>
              ) : null}
              {filteredDevices.length === 0 ? (
                <div className="rounded border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
                  No units match these filters. Try resetting filters or changing location, model,
                  rating, or unit count.
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
