"use client";

import { useState } from "react";
import { Edit3, Plus, Save, X } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import type { Device, DeviceStatus } from "@/lib/types";

type InventoryDraft = Pick<
  Device,
  "batteryHealth" | "mdmProfileLocked" | "pricePerDay" | "salePrice" | "sellable" | "status" | "stock"
>;

export default function InventoryPage() {
  const { data: devices, error, isLoading, setData: setDevices } = useApi(
    () => apiClient.devices.list({ stockMode: "raw" }),
    [],
    [],
  );
  const [message, setMessage] = useState("Inventory changes are persisted through the API.");
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [draft, setDraft] = useState<InventoryDraft | null>(null);

  function openEditor(device: Device) {
    setEditingDevice(device);
    setDraft({
      batteryHealth: device.batteryHealth,
      mdmProfileLocked: device.mdmProfileLocked,
      pricePerDay: device.pricePerDay,
      salePrice: device.salePrice,
      sellable: device.sellable,
      status: device.status,
      stock: device.stock,
    });
  }

  async function updateStatus(deviceId: string, status: DeviceStatus) {
    setDevices((current) =>
      current.map((device) =>
        device.id === deviceId ? { ...device, status } : device,
      ),
    );
    await apiClient.devices.update(deviceId, { status });
    setMessage("Item availability updated via API.");
  }

  async function adjustPrice(deviceId: string, direction: "up" | "down") {
    const target = devices.find((device) => device.id === deviceId);
    if (!target) return;
    const pricePerDay =
      direction === "up" ? target.pricePerDay + 10000 : Math.max(target.pricePerDay - 10000, 100000);
    setDevices((current) =>
      current.map((device) =>
        device.id === deviceId
          ? {
              ...device,
              pricePerDay,
            }
          : device,
      ),
    );
    await apiClient.devices.update(deviceId, { pricePerDay });
    setMessage("Rental price changed via API.");
  }

  async function saveInventoryEdit() {
    if (!editingDevice || !draft) return;

    const nextDraft = {
      ...draft,
      batteryHealth: Math.min(Math.max(Number(draft.batteryHealth), 0), 100),
      pricePerDay: Math.max(Number(draft.pricePerDay), 0),
      salePrice: Math.max(Number(draft.salePrice), 0),
      stock: Math.max(Number(draft.stock), 0),
    };
    const updated = await apiClient.devices.update(editingDevice.id, nextDraft);
    setDevices((current) => current.map((device) => (device.id === updated.id ? updated : device)));
    setEditingDevice(null);
    setDraft(null);
    setMessage(`${updated.modelName} inventory updated.`);
  }

  return (
    <AdminShell
      title="Inventory management"
      subtitle="Manage item availability, dynamic pricing, physical condition, asset health, and security readiness."
    >
      {error ? (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-600">{message}</p>
        <button className="flex items-center gap-2 rounded bg-brand-blue px-4 py-2 text-sm font-bold text-white" type="button">
          <Plus className="size-4" aria-hidden="true" />
          Add unit
        </button>
      </div>
      <section className="rounded border border-slate-200 bg-white shadow-sm">
        <div className="overflow-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4">Unit</th>
                <th className="p-4">Status</th>
                <th className="p-4">Rental / sale price</th>
                <th className="p-4">Health</th>
                <th className="p-4">Security</th>
                <th className="p-4">Physical stock</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="p-6 text-slate-600" colSpan={7}>
                    Loading inventory from API...
                  </td>
                </tr>
              ) : null}
              {devices.map((device) => (
                <tr className="border-b border-slate-100 align-top" key={device.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img className="size-16 rounded object-cover" src={device.imageUrl} alt={device.modelName} />
                      <div>
                        <p className="font-bold text-brand-ink">{device.modelName}</p>
                        <p className="text-slate-500">
                          {device.category} - {device.storageGb > 0 ? `${device.storageGb} GB` : device.color} -{" "}
                          {device.imei}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <select
                      className="rounded border border-slate-200 bg-white px-3 py-2"
                      value={device.status}
                      onChange={(event) => updateStatus(device.id, event.target.value as DeviceStatus)}
                    >
                      <option value="available">Available</option>
                      <option value="inactive">Inactive</option>
                      <option value="service">Maintenance</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-brand-ink">{formatCurrency(device.pricePerDay)}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Sale {device.sellable ? formatCurrency(device.salePrice) : "disabled"}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button className="rounded bg-slate-100 px-2 py-1 font-bold" onClick={() => adjustPrice(device.id, "down")} type="button">
                        -
                      </button>
                      <button className="rounded bg-slate-100 px-2 py-1 font-bold" onClick={() => adjustPrice(device.id, "up")} type="button">
                        +
                      </button>
                    </div>
                  </td>
                  <td className="p-4">{device.batteryHealth}%</td>
                  <td className="p-4">
                    <StatusBadge value={device.mdmProfileLocked ? "online" : "attention"} label={device.mdmProfileLocked ? "Locked" : "Review"} />
                  </td>
                  <td className="p-4">{device.stock}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        aria-label="Edit unit"
                        className="grid size-9 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-blue hover:text-brand-blue"
                        onClick={() => openEditor(device)}
                        type="button"
                      >
                        <Edit3 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {editingDevice && draft ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <section className="w-full max-w-xl rounded border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Edit inventory</p>
                <h2 className="mt-1 text-xl font-bold text-brand-ink">{editingDevice.modelName}</h2>
                <p className="mt-1 text-sm text-slate-600">{editingDevice.imei}</p>
              </div>
              <button
                aria-label="Close edit inventory"
                className="grid size-9 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-coral hover:text-brand-coral"
                onClick={() => {
                  setEditingDevice(null);
                  setDraft(null);
                }}
                type="button"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Operational status</span>
                <select
                  className="rounded border border-slate-200 px-3 py-3"
                  value={draft.status}
                  onChange={(event) => setDraft({ ...draft, status: event.target.value as DeviceStatus })}
                >
                  <option value="available">Available</option>
                  <option value="inactive">Inactive</option>
                  <option value="service">Maintenance</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Physical stock</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  min={0}
                  type="number"
                  value={draft.stock}
                  onChange={(event) => setDraft({ ...draft, stock: Number(event.target.value) })}
                />
                <span className="text-xs font-semibold text-slate-500">
                  Total unit fisik. Stok customer otomatis dikurangi order aktif.
                </span>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Daily rental price</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  min={0}
                  step={10000}
                  type="number"
                  value={draft.pricePerDay}
                  onChange={(event) => setDraft({ ...draft, pricePerDay: Number(event.target.value) })}
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Sale price</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  min={0}
                  step={100000}
                  type="number"
                  value={draft.salePrice}
                  onChange={(event) => setDraft({ ...draft, salePrice: Number(event.target.value) })}
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Asset health</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  max={100}
                  min={0}
                  type="number"
                  value={draft.batteryHealth}
                  onChange={(event) => setDraft({ ...draft, batteryHealth: Number(event.target.value) })}
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded bg-slate-50 p-4 text-sm font-bold text-slate-700 sm:col-span-2">
                Available for sale
                <input
                  checked={draft.sellable}
                  type="checkbox"
                  onChange={(event) => setDraft({ ...draft, sellable: event.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded bg-slate-50 p-4 text-sm font-bold text-slate-700 sm:col-span-2">
                Security profile locked
                <input
                  checked={draft.mdmProfileLocked}
                  type="checkbox"
                  onChange={(event) => setDraft({ ...draft, mdmProfileLocked: event.target.checked })}
                />
              </label>
            </div>
            <button
              className="mt-5 flex w-full items-center justify-center gap-2 rounded bg-brand-blue px-4 py-3 text-sm font-bold text-white"
              onClick={saveInventoryEdit}
              type="button"
            >
              <Save className="size-4" aria-hidden="true" />
              Save inventory
            </button>
          </section>
        </div>
      ) : null}
    </AdminShell>
  );
}
