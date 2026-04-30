"use client";

import { useEffect, useState } from "react";
import { Percent, Save, ShieldCheck, UserCog } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import type { AdminSettings } from "@/lib/types";

const emptySettings: AdminSettings = {
  hideInactiveMdm: true,
  id: "owner",
  ktpAccessPolicy: "ops_only",
  lateFinePerDay: 150000,
  requireSecurityApproval: true,
  seasonalMultiplier: 1.15,
  updatedAt: "",
};

const roles = [
  {
    role: "Super Admin",
    access: "Full platform data, pricing policy, staff access, disputes, audit review.",
  },
  {
    role: "Staff Operasional",
    access: "KTP validation, handover confirmation, inventory status, customer support.",
  },
  {
    role: "Staff Keamanan",
    access: "iPhone iCloud tracking, geofence alerts, remote lock, play sound, wipe commands.",
  },
  {
    role: "Customer",
    access: "Search, booking, payment status, rental history, post-rental review.",
  },
];

export default function SettingsPage() {
  const { data: settings, error, isLoading, setData: setSettings } = useApi(
    () => apiClient.settings.admin(),
    emptySettings,
    [],
  );
  const [draft, setDraft] = useState<AdminSettings>(emptySettings);
  const [toast, setToast] = useState("Admin settings are loaded from the API.");

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  async function saveSettings() {
    const updated = await apiClient.settings.updateAdmin({
      hideInactiveMdm: draft.hideInactiveMdm,
      ktpAccessPolicy: draft.ktpAccessPolicy,
      lateFinePerDay: draft.lateFinePerDay,
      requireSecurityApproval: draft.requireSecurityApproval,
      seasonalMultiplier: draft.seasonalMultiplier,
    });
    setSettings(updated);
    setToast("Admin settings saved.");
  }

  return (
    <AdminShell
      title="Owner settings"
      subtitle="Manage live pricing policy, fines, staff permissions, and security enforcement."
    >
      {error ? (
        <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      <div className="mb-5 rounded border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-900">
        {isLoading ? "Loading admin settings..." : toast}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
            <Percent className="size-5 text-brand-blue" aria-hidden="true" />
            Pricing policy
          </h2>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-600">Seasonal multiplier</span>
              <input
                className="rounded border border-slate-200 px-3 py-3"
                min={1}
                step={0.01}
                type="number"
                value={draft.seasonalMultiplier}
                onChange={(event) =>
                  setDraft({ ...draft, seasonalMultiplier: Number(event.target.value) })
                }
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-600">Late fine per day</span>
              <input
                className="rounded border border-slate-200 px-3 py-3"
                min={0}
                step={10000}
                type="number"
                value={draft.lateFinePerDay}
                onChange={(event) => setDraft({ ...draft, lateFinePerDay: Number(event.target.value) })}
              />
              <span className="text-sm text-slate-500">{formatCurrency(draft.lateFinePerDay)}</span>
            </label>
            <label className="flex items-center gap-3 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-700">
              <input
                checked={draft.hideInactiveMdm}
                type="checkbox"
                onChange={(event) => setDraft({ ...draft, hideInactiveMdm: event.target.checked })}
              />
              Hide units when security profile is inactive
            </label>
          </div>
        </section>
        <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
            <ShieldCheck className="size-5 text-brand-teal" aria-hidden="true" />
            Security compliance
          </h2>
          <div className="mt-5 grid gap-4">
            <label className="flex items-center gap-3 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-700">
              <input
                checked={draft.requireSecurityApproval}
                type="checkbox"
                onChange={(event) =>
                  setDraft({ ...draft, requireSecurityApproval: event.target.checked })
                }
              />
              Remote wipe requires security approval
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-bold text-slate-600">KTP access policy</span>
              <select
                className="rounded border border-slate-200 px-3 py-3 text-sm"
                value={draft.ktpAccessPolicy}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    ktpAccessPolicy: event.target.value as AdminSettings["ktpAccessPolicy"],
                  })
                }
              >
                <option value="ops_only">Operations staff</option>
                <option value="admin_only">Super admin only</option>
              </select>
            </label>
          </div>
        </section>
      </div>
      <button
        className="mt-6 flex items-center justify-center gap-2 rounded bg-brand-blue px-5 py-3 text-sm font-bold text-white"
        onClick={saveSettings}
        type="button"
      >
        <Save className="size-4" aria-hidden="true" />
        Save admin settings
      </button>
      <section className="mt-6 rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
          <UserCog className="size-5 text-brand-coral" aria-hidden="true" />
          RBAC matrix
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {roles.map((role) => (
            <article className="rounded bg-slate-50 p-4" key={role.role}>
              <h3 className="font-bold text-brand-ink">{role.role}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{role.access}</p>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
