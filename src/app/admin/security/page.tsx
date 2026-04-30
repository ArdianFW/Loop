"use client";

import { useEffect, useState } from "react";
import { Cloud, Link2, Lock, MapPin, Radar, RefreshCw, ShieldAlert, Trash2, Unlink, Volume2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { isIphoneTrackable } from "@/lib/tracking";
import type { CommandType } from "@/lib/types";

const commands: Array<{ type: CommandType; label: string; icon: typeof Lock }> = [
  { type: "lock", label: "Remote Lock", icon: Lock },
  { type: "sound", label: "Play Sound", icon: Volume2 },
  { type: "wipe", label: "Wipe Data", icon: Trash2 },
  { type: "track", label: "Refresh Track", icon: Radar },
];

export default function SecurityPage() {
  const { data: apiDevices, error: devicesError, setData: setApiDevices } = useApi(
    () => apiClient.devices.list(),
    [],
    [],
  );
  const { data: apiCommandLogs, setData: setApiCommandLogs } = useApi(
    () => apiClient.commands.list(),
    [],
    [],
  );
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [appleIdEmail, setAppleIdEmail] = useState("");
  const [appSpecificCode, setAppSpecificCode] = useState("");
  const [icloudMessage, setIcloudMessage] = useState("");
  const [lastCommand, setLastCommand] = useState("No command issued in this session.");
  const trackableIphones = apiDevices.filter(isIphoneTrackable);
  const selectedDevice = trackableIphones.find((device) => device.id === selectedDeviceId) ?? trackableIphones[0];
  const hasIcloudConnection = Boolean(selectedDevice?.icloudAccountEmail);

  useEffect(() => {
    setAppleIdEmail(selectedDevice?.icloudAccountEmail ?? "");
    setAppSpecificCode("");
    setIcloudMessage("");
  }, [selectedDevice?.id, selectedDevice?.icloudAccountEmail]);

  function updateDeviceInState(updatedDevice: NonNullable<typeof selectedDevice>) {
    setApiDevices((current) =>
      current.map((device) => (device.id === updatedDevice.id ? updatedDevice : device)),
    );
  }

  async function connectIcloud() {
    if (!selectedDevice) return;
    const email = appleIdEmail.trim().toLowerCase();

    if (!email.includes("@") || appSpecificCode.trim().length < 6) {
      setIcloudMessage("Isi Apple ID dan kode aplikasi terlebih dahulu.");
      return;
    }

    const now = new Date().toISOString();
    const updatedDevice = await apiClient.devices.update(selectedDevice.id, {
      findMyStatus: "online",
      icloudAccountEmail: email,
      icloudConnectedAt: selectedDevice.icloudConnectedAt || now,
      icloudLastSyncAt: now,
    });
    updateDeviceInState(updatedDevice);
    setAppSpecificCode("");
    setIcloudMessage(`iCloud tersambung untuk ${selectedDevice.modelName}.`);
  }

  async function syncIcloud() {
    if (!selectedDevice || !hasIcloudConnection) return;
    const updatedDevice = await apiClient.devices.update(selectedDevice.id, {
      findMyStatus: "online",
      icloudLastSyncAt: new Date().toISOString(),
    });
    updateDeviceInState(updatedDevice);
    setIcloudMessage(`Lokasi iCloud ${selectedDevice.modelName} berhasil disinkronkan.`);
  }

  async function disconnectIcloud() {
    if (!selectedDevice) return;
    const updatedDevice = await apiClient.devices.update(selectedDevice.id, {
      findMyStatus: "offline",
      icloudAccountEmail: "",
      icloudConnectedAt: "",
      icloudLastSyncAt: "",
    });
    updateDeviceInState(updatedDevice);
    setAppleIdEmail("");
    setAppSpecificCode("");
    setIcloudMessage(`Koneksi iCloud ${selectedDevice.modelName} dilepas.`);
  }

  async function issueCommand(command: CommandType) {
    if (!selectedDevice || !hasIcloudConnection) return;
    setLastCommand(`${command.toUpperCase()} command queued for ${selectedDevice.modelName}.`);
    const created = await apiClient.commands.create({
      commandType: command,
      deviceId: selectedDevice.id,
      triggeredBy: "staff_security",
    });
    setApiCommandLogs((current) => [created, ...current]);
  }

  return (
    <AdminShell
      title="iPhone tracking and commands"
      subtitle="Only iPhone units are available for live location tracking because they use iCloud/Find My as the location source."
    >
      {devicesError ? (
        <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {devicesError}
        </div>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-brand-ink">iCloud tracking view</h2>
              <p className="mt-1 text-sm text-slate-600">
                Tracking panel only lists iPhone units. Connect iCloud first to activate commands.
              </p>
            </div>
            <select
              className="rounded border border-slate-200 bg-white px-3 py-2 text-sm"
              value={selectedDeviceId}
              onChange={(event) => setSelectedDeviceId(event.target.value)}
            >
              <option value="">Select iPhone</option>
              {trackableIphones.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.modelName} - iCloud tracking
                </option>
              ))}
            </select>
          </div>
          <div className="relative mt-5 min-h-80 overflow-hidden rounded bg-[#dfe9ef] sm:min-h-[430px]">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.45)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,.45)_1px,transparent_1px)] bg-[size:42px_42px]" />
            <div className="absolute left-[45%] top-[42%] grid size-20 place-items-center rounded-full bg-brand-blue/15">
              <div className="grid size-10 place-items-center rounded-full bg-brand-blue text-white shadow-soft">
                <MapPin className="size-5" aria-hidden="true" />
              </div>
            </div>
            <div className="absolute bottom-4 left-4 right-4 rounded bg-white/95 p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {selectedDevice ? (
                  <>
                    <div>
                      <p className="font-bold text-brand-ink">{selectedDevice.modelName}</p>
                      <p className="text-sm text-slate-600">
                        Lat {selectedDevice.lastLatitude}, Lng {selectedDevice.lastLongitude}
                      </p>
                      <p className="text-xs font-semibold text-slate-500">
                        {hasIcloudConnection
                          ? `Connected to ${selectedDevice.icloudAccountEmail}`
                          : "iCloud belum tersambung"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <StatusBadge value={hasIcloudConnection ? selectedDevice.findMyStatus : "offline"} />
                      <StatusBadge value={selectedDevice.geofenceStatus} />
                    </div>
                  </>
                ) : (
                  <p className="font-semibold text-slate-600">
                    No trackable iPhone unit is available in inventory.
                  </p>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 rounded bg-blue-50 p-3 text-sm font-semibold leading-6 text-blue-900">
            Camera, drone, laptop, projector, and console units are managed through inventory and order
            workflows only. They are not shown here because they do not provide iCloud live location.
          </p>
        </section>
        <aside className="grid h-fit gap-5">
          <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
              <Cloud className="size-5 text-brand-blue" aria-hidden="true" />
              Connect iCloud
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Simpan Apple ID iPhone rental agar panel Find My bisa dipakai sebagai sumber lokasi. Kode
              aplikasi tidak disimpan.
            </p>
            {selectedDevice ? (
              <div className="mt-4 grid gap-3">
                <label className="grid gap-1 text-sm font-bold text-slate-700">
                  Apple ID
                  <input
                    className="rounded border border-slate-200 px-3 py-2 font-normal text-brand-ink outline-none focus:border-brand-blue"
                    onChange={(event) => setAppleIdEmail(event.target.value)}
                    placeholder="icloud@looprent.test"
                    type="email"
                    value={appleIdEmail}
                  />
                </label>
                <label className="grid gap-1 text-sm font-bold text-slate-700">
                  App-specific code
                  <input
                    className="rounded border border-slate-200 px-3 py-2 font-normal text-brand-ink outline-none focus:border-brand-blue"
                    onChange={(event) => setAppSpecificCode(event.target.value)}
                    placeholder="Input saat connect"
                    type="password"
                    value={appSpecificCode}
                  />
                </label>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                  <button
                    className="flex items-center justify-center gap-2 rounded bg-brand-blue px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    onClick={connectIcloud}
                    type="button"
                  >
                    <Link2 className="size-4" aria-hidden="true" />
                    {hasIcloudConnection ? "Update connection" : "Connect iCloud"}
                  </button>
                  <button
                    className="flex items-center justify-center gap-2 rounded border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!hasIcloudConnection}
                    onClick={syncIcloud}
                    type="button"
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Sync location
                  </button>
                  <button
                    className="flex items-center justify-center gap-2 rounded border border-red-200 px-4 py-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 xl:col-span-1"
                    disabled={!hasIcloudConnection}
                    onClick={disconnectIcloud}
                    type="button"
                  >
                    <Unlink className="size-4" aria-hidden="true" />
                    Disconnect
                  </button>
                </div>
                {icloudMessage ? (
                  <p className="rounded bg-blue-50 p-3 text-sm font-semibold text-blue-900">
                    {icloudMessage}
                  </p>
                ) : null}
                {selectedDevice.icloudLastSyncAt ? (
                  <p className="text-xs font-semibold text-slate-500">
                    Last sync: {new Date(selectedDevice.icloudLastSyncAt).toLocaleString("id-ID")}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 rounded bg-slate-50 p-3 text-sm font-semibold text-slate-600">
                Tidak ada unit iPhone yang bisa disambungkan.
              </p>
            )}
          </section>
          <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-bold text-brand-ink">
              <ShieldAlert className="size-5 text-brand-coral" aria-hidden="true" />
              iCloud command
            </h2>
            <p className="mt-2 text-sm text-slate-600">{lastCommand}</p>
            <div className="mt-4 grid gap-2">
              {commands.map((command) => {
                const Icon = command.icon;
                return (
                  <button
                    className="flex items-center justify-center gap-2 rounded border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                    disabled={!selectedDevice || !hasIcloudConnection}
                    key={command.type}
                    onClick={() => issueCommand(command.type)}
                    type="button"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {command.label}
                  </button>
                );
              })}
            </div>
          </section>
          <section className="rounded border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold text-brand-ink">Command logs</h2>
            <div className="mt-4 grid gap-3">
              {apiCommandLogs.map((log) => (
                <div className="rounded bg-slate-50 p-3" key={log.id}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold capitalize text-brand-ink">{log.commandType}</p>
                    <StatusBadge value={log.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{log.timestamp}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </AdminShell>
  );
}
