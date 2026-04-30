"use client";

import { useMemo, useState } from "react";
import { Edit3, Save, ShieldCheck, UserCheck, UserCog, Users, X } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { useApi } from "@/hooks/use-api";
import { apiClient } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type { AdminUser, UserRole } from "@/lib/types";

const roles: Array<{ label: string; value: UserRole }> = [
  { label: "Super Admin", value: "super_admin" },
  { label: "Staff Operasional", value: "staff_ops" },
  { label: "Staff Keamanan", value: "staff_security" },
  { label: "Customer", value: "customer" },
];

function roleLabel(role: UserRole) {
  return roles.find((item) => item.value === role)?.label ?? role;
}

function roleTone(role: UserRole) {
  if (role === "super_admin") return "bg-brand-ink text-white";
  if (role === "staff_ops") return "bg-blue-50 text-brand-blue";
  if (role === "staff_security") return "bg-red-50 text-red-700";
  return "bg-slate-100 text-slate-700";
}

export default function AdminUsersPage() {
  const { data: users, error, isLoading, setData: setUsers } = useApi(
    () => apiClient.users.list(),
    [],
    [],
  );
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("Manage access for customers and internal staff.");
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editDraft, setEditDraft] = useState({
    email: "",
    name: "",
    password: "",
    role: "customer" as UserRole,
  });

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        user.name.toLowerCase().includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery);
      return matchesRole && matchesQuery;
    });
  }, [query, roleFilter, users]);

  const staffCount = users.filter((user) => user.role !== "customer").length;
  const verifiedCustomers = users.filter((user) => user.customerVerified).length;

  async function updateRole(user: AdminUser, role: UserRole) {
    setUsers((current) =>
      current.map((item) => (item.id === user.id ? { ...item, role } : item)),
    );
    const updated = await apiClient.users.updateRole(user.id, role);
    setUsers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setToast(`${updated.name} is now ${roleLabel(updated.role)}.`);
  }

  function openEdit(user: AdminUser) {
    setEditingUser(user);
    setEditDraft({
      email: user.email,
      name: user.name,
      password: "",
      role: user.role,
    });
  }

  async function saveProfile() {
    if (!editingUser) return;

    const updated = await apiClient.users.update({
      email: editDraft.email,
      name: editDraft.name,
      password: editDraft.password || undefined,
      role: editDraft.role,
      userId: editingUser.id,
    });
    setUsers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setToast(`${updated.name} profile updated.`);
    setEditingUser(null);
  }

  return (
    <AdminShell
      title="Manajemen Pengguna"
      subtitle="Kelola akun customer, staff operasional, staff keamanan, dan super admin."
    >
      {error ? (
        <div className="mb-5 rounded border border-red-200 bg-red-50 p-4 font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <Users className="size-5 text-brand-blue" aria-hidden="true" />
          <p className="mt-4 text-2xl font-bold text-brand-ink">{users.length}</p>
          <p className="mt-1 text-sm text-slate-600">Total users</p>
        </article>
        <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <UserCog className="size-5 text-brand-coral" aria-hidden="true" />
          <p className="mt-4 text-2xl font-bold text-brand-ink">{staffCount}</p>
          <p className="mt-1 text-sm text-slate-600">Internal staff</p>
        </article>
        <article className="rounded border border-slate-200 bg-white p-5 shadow-sm">
          <UserCheck className="size-5 text-emerald-600" aria-hidden="true" />
          <p className="mt-4 text-2xl font-bold text-brand-ink">{verifiedCustomers}</p>
          <p className="mt-1 text-sm text-slate-600">Verified customers</p>
        </article>
      </section>
      <div className="mt-5 rounded border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-900">
        {isLoading ? "Loading users from API..." : toast}
      </div>
      <section className="mt-5 rounded border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              className={`rounded px-3 py-2 text-sm font-bold ${
                roleFilter === "all" ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-700"
              }`}
              onClick={() => setRoleFilter("all")}
              type="button"
            >
              All
            </button>
            {roles.map((role) => (
              <button
                className={`rounded px-3 py-2 text-sm font-bold ${
                  roleFilter === role.value ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-700"
                }`}
                key={role.value}
                onClick={() => setRoleFilter(role.value)}
                type="button"
              >
                {role.label}
              </button>
            ))}
          </div>
          <input
            className="w-full rounded border border-slate-200 px-3 py-2 text-sm sm:w-72"
            placeholder="Search name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="mt-4 overflow-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Customer status</th>
                <th className="p-4">Created</th>
                <th className="p-4">Access</th>
                <th className="p-4">Profile</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr className="border-b border-slate-100 align-top" key={user.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-blue text-sm font-bold text-white">
                        {user.name.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="break-words font-bold text-brand-ink">{user.name}</p>
                        <p className="break-words text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex rounded px-3 py-1 text-xs font-bold ${roleTone(user.role)}`}>
                      {roleLabel(user.role)}
                    </span>
                  </td>
                  <td className="p-4">
                    {user.customerId ? (
                      <div>
                        <p className="font-bold text-brand-ink">
                          {user.customerVerified ? "KTP verified" : "Needs KTP review"}
                        </p>
                        <p className="text-slate-500">Credit score {user.creditScore ?? 0}</p>
                      </div>
                    ) : (
                      <p className="text-slate-500">Internal account</p>
                    )}
                  </td>
                  <td className="p-4">{formatDate(user.createdAt)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="size-4 text-slate-400" aria-hidden="true" />
                      <select
                        className="rounded border border-slate-200 bg-white px-3 py-2"
                        value={user.role}
                        onChange={(event) => updateRole(user, event.target.value as UserRole)}
                      >
                        {roles.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="p-4">
                    <button
                      className="flex items-center justify-center gap-2 rounded border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                      onClick={() => openEdit(user)}
                      type="button"
                    >
                      <Edit3 className="size-4" aria-hidden="true" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && visibleUsers.length === 0 ? (
                <tr>
                  <td className="p-6 text-center text-slate-600" colSpan={6}>
                    No users match the current filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      {editingUser ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
          <section className="w-full max-w-xl rounded border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-brand-blue">Edit user profile</p>
                <h2 className="mt-1 text-xl font-bold text-brand-ink">{editingUser.name}</h2>
              </div>
              <button
                className="grid size-9 place-items-center rounded border border-slate-200 text-slate-600 hover:border-brand-coral hover:text-brand-coral"
                onClick={() => setEditingUser(null)}
                type="button"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5 grid gap-4">
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Name</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  value={editDraft.name}
                  onChange={(event) => setEditDraft({ ...editDraft, name: event.target.value })}
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Email</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  type="email"
                  value={editDraft.email}
                  onChange={(event) => setEditDraft({ ...editDraft, email: event.target.value })}
                />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">Role</span>
                <select
                  className="rounded border border-slate-200 px-3 py-3"
                  value={editDraft.role}
                  onChange={(event) => setEditDraft({ ...editDraft, role: event.target.value as UserRole })}
                >
                  {roles.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-bold text-slate-600">New password</span>
                <input
                  className="rounded border border-slate-200 px-3 py-3"
                  minLength={8}
                  placeholder="Leave blank to keep current password"
                  type="password"
                  value={editDraft.password}
                  onChange={(event) => setEditDraft({ ...editDraft, password: event.target.value })}
                />
              </label>
            </div>
            <button
              className="mt-5 flex w-full items-center justify-center gap-2 rounded bg-brand-blue px-4 py-3 text-sm font-bold text-white"
              onClick={saveProfile}
              type="button"
            >
              <Save className="size-4" aria-hidden="true" />
              Save profile
            </button>
          </section>
        </div>
      ) : null}
    </AdminShell>
  );
}
