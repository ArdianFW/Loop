"use client";

import { useEffect, useState } from "react";
import { Bell, Globe2, Save, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import type { CustomerSettings } from "@/lib/types";

const emptySettings: CustomerSettings = {
  currency: "IDR",
  customerId: "",
  emailReminders: true,
  language: "id",
  privacyMode: "standard",
  updatedAt: "",
  whatsappEnabled: true,
};

export default function SettingsPage() {
  const { data: settings, error, isLoading, setData: setSettings } = useApi(
    () => apiClient.settings.customer(),
    emptySettings,
    [],
  );
  const [draft, setDraft] = useState<CustomerSettings>(emptySettings);
  const [toast, setToast] = useState("Settings are loaded from your account API.");

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  async function saveSettings() {
    const updated = await apiClient.settings.updateCustomer({
      currency: draft.currency,
      emailReminders: draft.emailReminders,
      language: draft.language,
      privacyMode: draft.privacyMode,
      whatsappEnabled: draft.whatsappEnabled,
    });
    setSettings(updated);
    setToast("Settings saved.");
  }

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-8">
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Customer account</p>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink sm:text-3xl">Settings</h1>
          <p className="mt-2 text-slate-600">Manage notification, language, currency, and privacy preferences.</p>
        </div>
        {error ? (
          <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
            {error}
          </div>
        ) : null}
        <div className="mb-5 rounded border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-900">
          {isLoading ? "Loading settings..." : toast}
        </div>
        <section className="grid gap-5 lg:grid-cols-3">
          <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <Bell className="size-5 text-brand-blue" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-brand-ink">Notifications</h2>
            <div className="mt-4 grid gap-3">
              <label className="flex items-center justify-between gap-3 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                WhatsApp updates
                <input
                  checked={draft.whatsappEnabled}
                  type="checkbox"
                  onChange={(event) => setDraft({ ...draft, whatsappEnabled: event.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                Email reminders
                <input
                  checked={draft.emailReminders}
                  type="checkbox"
                  onChange={(event) => setDraft({ ...draft, emailReminders: event.target.checked })}
                />
              </label>
            </div>
          </article>
          <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <Globe2 className="size-5 text-brand-blue" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-brand-ink">Locale</h2>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Language</span>
                <select
                  className="rounded border border-slate-200 px-3 py-3 text-sm"
                  value={draft.language}
                  onChange={(event) =>
                    setDraft({ ...draft, language: event.target.value as CustomerSettings["language"] })
                  }
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Currency</span>
                <select
                  className="rounded border border-slate-200 px-3 py-3 text-sm"
                  value={draft.currency}
                  onChange={(event) =>
                    setDraft({ ...draft, currency: event.target.value as CustomerSettings["currency"] })
                  }
                >
                  <option value="IDR">IDR</option>
                  <option value="USD">USD</option>
                </select>
              </label>
            </div>
          </article>
          <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <ShieldCheck className="size-5 text-brand-blue" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-brand-ink">Privacy</h2>
            <div className="mt-4 grid gap-3">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">KTP visibility</span>
                <select
                  className="rounded border border-slate-200 px-3 py-3 text-sm"
                  value={draft.privacyMode}
                  onChange={(event) =>
                    setDraft({ ...draft, privacyMode: event.target.value as CustomerSettings["privacyMode"] })
                  }
                >
                  <option value="standard">Operations staff</option>
                  <option value="restricted">Admin approval only</option>
                </select>
              </label>
            </div>
          </article>
        </section>
        <button
          className="mt-6 flex items-center justify-center gap-2 rounded bg-brand-blue px-5 py-3 text-sm font-bold text-white"
          onClick={saveSettings}
          type="button"
        >
          <Save className="size-4" aria-hidden="true" />
          Save settings
        </button>
      </main>
    </>
  );
}
