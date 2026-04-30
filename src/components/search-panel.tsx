"use client";

import { useState } from "react";
import { CalendarDays, MapPin, PackageSearch, Search, Users } from "lucide-react";

export interface SearchState {
  location: string;
  startDate: string;
  endDate: string;
  model: string;
  units: number;
}

export function SearchPanel({
  compact = false,
  onSearch,
}: {
  compact?: boolean;
  onSearch?: (state: SearchState) => void;
}) {
  const [state, setState] = useState<SearchState>({
    location: "",
    startDate: "2026-05-01",
    endDate: "2026-05-05",
    model: "Any item",
    units: 1,
  });

  function update<K extends keyof SearchState>(key: K, value: SearchState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      className={
        compact
          ? "relative z-10 grid gap-3 rounded border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_1fr_auto_auto]"
          : "relative z-10 grid gap-3 rounded border-4 border-brand-gold bg-brand-gold p-2 shadow-soft md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]"
      }
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.(state);
      }}
    >
      <label className="flex min-h-16 min-w-0 items-center gap-3 rounded bg-white px-4">
        <MapPin className="size-5 text-brand-blue" aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-xs font-bold uppercase text-slate-500">Location</span>
          <input
            className="focus-ring w-full border-0 bg-transparent text-sm font-semibold text-brand-ink outline-none"
            placeholder="All locations"
            value={state.location}
            onChange={(event) => update("location", event.target.value)}
          />
        </span>
      </label>
      <label className="flex min-h-16 min-w-0 items-center gap-3 rounded bg-white px-4">
        <CalendarDays className="size-5 text-brand-blue" aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-xs font-bold uppercase text-slate-500">Start</span>
          <input
            className="focus-ring w-full border-0 bg-transparent text-sm font-semibold text-brand-ink outline-none"
            type="date"
            value={state.startDate}
            onChange={(event) => update("startDate", event.target.value)}
          />
        </span>
      </label>
      <label className="flex min-h-16 min-w-0 items-center gap-3 rounded bg-white px-4">
        <CalendarDays className="size-5 text-brand-blue" aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-xs font-bold uppercase text-slate-500">Return</span>
          <input
            className="focus-ring w-full border-0 bg-transparent text-sm font-semibold text-brand-ink outline-none"
            type="date"
            value={state.endDate}
            onChange={(event) => update("endDate", event.target.value)}
          />
        </span>
      </label>
      <label className="flex min-h-16 min-w-0 items-center gap-3 rounded bg-white px-4">
        <PackageSearch className="size-5 text-brand-blue" aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-xs font-bold uppercase text-slate-500">Item</span>
          <select
            className="focus-ring w-full border-0 bg-transparent text-sm font-semibold text-brand-ink outline-none"
            value={state.model}
            onChange={(event) => update("model", event.target.value)}
          >
            <option>Any item</option>
            <option>Smartphone</option>
            <option>Camera</option>
            <option>Drone</option>
            <option>Laptop</option>
            <option>Projector</option>
            <option>Game Console</option>
            <option>iPhone 15 Pro Max</option>
            <option>iPhone 15 Pro</option>
            <option>iPhone 14 Pro Max</option>
            <option>iPhone 13 Pro Max</option>
            <option>Sony Alpha A6400 Kit</option>
            <option>DJI Mini 4 Pro Fly More</option>
            <option>Epson EB-W51 Projector</option>
            <option>MacBook Pro M2 14-inch</option>
            <option>PlayStation 5 Disc Edition</option>
          </select>
        </span>
      </label>
      <label className="flex min-h-16 min-w-0 items-center gap-3 rounded bg-white px-4">
        <Users className="size-5 text-brand-blue" aria-hidden="true" />
        <span className="flex flex-1 flex-col">
          <span className="text-xs font-bold uppercase text-slate-500">Units</span>
          <input
            className="focus-ring w-16 border-0 bg-transparent text-sm font-semibold text-brand-ink outline-none"
            min={1}
            max={8}
            type="number"
            value={state.units}
            onChange={(event) => update("units", Number(event.target.value))}
          />
        </span>
      </label>
      <button
        className="flex min-h-16 items-center justify-center gap-2 rounded bg-brand-blue px-6 font-bold text-white hover:bg-blue-700 md:col-span-2 xl:col-span-1"
        type="submit"
      >
        <Search className="size-5" aria-hidden="true" />
        Search
      </button>
    </form>
  );
}
