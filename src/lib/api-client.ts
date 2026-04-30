import type {
  CommandLog,
  Customer,
  AdminUser,
  AdminSettings,
  CustomerSettings,
  DashboardMetrics,
  Device,
  Rental,
  Review,
  Transaction,
} from "@/lib/types";

interface ApiEnvelope<T> {
  data: T;
}

async function api<T>(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => undefined);
    throw new Error(error?.error?.message ?? `API request failed: ${response.status}`);
  }

  return ((await response.json()) as ApiEnvelope<T>).data;
}

export const apiClient = {
  commands: {
    create(input: { commandType: string; deviceId: string; triggeredBy?: string }) {
      return api<CommandLog>("/api/admin/commands", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    list(deviceId?: string) {
      const params = deviceId ? `?deviceId=${encodeURIComponent(deviceId)}` : "";
      return api<CommandLog[]>(`/api/admin/commands${params}`);
    },
  },
  customers: {
    list() {
      return api<Customer[]>("/api/customers");
    },
    me() {
      return api<Customer>("/api/customers/me");
    },
    updateProfile(input: { fullName?: string; ktpImgUrl?: string; nikKtp?: string; phone?: string }) {
      return api<Customer>("/api/customers/me", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
    updateKtp(input: { fullName?: string; ktpImgUrl: string; nikKtp?: string; phone?: string }) {
      return apiClient.customers.updateProfile(input);
    },
  },
  devices: {
    get(id: string) {
      return api<Device>(`/api/devices/${id}`);
    },
    list(params?: Record<string, string | number | boolean | undefined>) {
      const searchParams = new URLSearchParams();
      Object.entries(params ?? {}).forEach(([key, value]) => {
        if (value !== undefined && value !== "") {
          searchParams.set(key, String(value));
        }
      });
      const query = searchParams.toString();
      return api<Device[]>(`/api/devices${query ? `?${query}` : ""}`);
    },
    update(id: string, input: Partial<Device>) {
      return api<Device>(`/api/devices/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
  },
  finance: {
    summary() {
      return api<{ pending: number; settled: number; transactions: Transaction[] }>(
        "/api/admin/finance",
      );
    },
  },
  metrics: {
    get() {
      return api<DashboardMetrics>("/api/admin/metrics");
    },
  },
  settings: {
    admin() {
      return api<AdminSettings>("/api/admin/settings");
    },
    customer() {
      return api<CustomerSettings>("/api/settings");
    },
    updateAdmin(input: Partial<AdminSettings>) {
      return api<AdminSettings>("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
    updateCustomer(input: Partial<CustomerSettings>) {
      return api<CustomerSettings>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
  },
  uploads: {
    async ktp(file: File) {
      const formData = new FormData();
      formData.set("file", file);

      const response = await fetch("/api/uploads/ktp", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => undefined);
        throw new Error(error?.error?.message ?? `API request failed: ${response.status}`);
      }

      return ((await response.json()) as ApiEnvelope<{
        filename: string;
        size: number;
        type: string;
        url: string;
      }>).data;
    },
  },
  users: {
    list() {
      return api<AdminUser[]>("/api/admin/users");
    },
    update(input: {
      email?: string;
      name?: string;
      password?: string;
      role?: AdminUser["role"];
      userId: string;
    }) {
      return api<AdminUser>("/api/admin/users", {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
    updateRole(userId: string, role: AdminUser["role"]) {
      return apiClient.users.update({ userId, role });
    },
  },
  rentals: {
    create(input: {
      customerId: string;
      deviceId: string;
      endDate: string;
      handoverMethod: "delivery" | "pickup";
      insurance: boolean;
      orderType?: Rental["orderType"];
      startDate: string;
      units: number;
    }) {
      return api<Rental>("/api/rentals", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    list(params?: { customerId?: string; status?: string }) {
      const searchParams = new URLSearchParams();
      if (params?.customerId) searchParams.set("customerId", params.customerId);
      if (params?.status) searchParams.set("status", params.status);
      const query = searchParams.toString();
      return api<Rental[]>(`/api/rentals${query ? `?${query}` : ""}`);
    },
    update(id: string, input: Partial<Rental>) {
      return api<Rental>(`/api/rentals/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
  },
  reviews: {
    list(deviceId?: string) {
      const params = deviceId ? `?deviceId=${encodeURIComponent(deviceId)}` : "";
      return api<Review[]>(`/api/reviews${params}`);
    },
  },
};
