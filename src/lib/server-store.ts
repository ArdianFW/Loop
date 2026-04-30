import { query } from "@/lib/db";
import { hashPassword } from "better-auth/crypto";
import type {
  CommandLog,
  CommandStatus,
  CommandType,
  AdminUser,
  AdminSettings,
  Customer,
  CustomerSettings,
  DashboardMetrics,
  Device,
  DeviceStatus,
  LocationLog,
  PaymentStatus,
  Rental,
  RentalStatus,
  Review,
  Transaction,
  UserRole,
} from "@/lib/types";
import { getRentalDays } from "@/lib/utils";

let initPromise: Promise<void> | undefined;

const stockHoldingRentalStatusSql =
  "'pending_verification', 'approved', 'handover', 'active', 'overdue'";

type DeviceRow = {
  battery_health: number;
  category: string;
  color: string;
  find_my_status: Device["findMyStatus"];
  geofence_status: Device["geofenceStatus"];
  id: string;
  image_url: string;
  imei: string;
  icloud_account_email: string | null;
  icloud_connected_at: string | Date | null;
  icloud_last_sync_at: string | Date | null;
  last_latitude: string | number;
  last_longitude: string | number;
  location: string;
  mdm_device_id: string;
  mdm_profile_locked: boolean;
  model_name: string;
  physical_grade: Device["physicalGrade"];
  price_per_day: number;
  rating: string | number;
  review_count: number;
  sale_price: number;
  serial_number: string;
  sellable: boolean;
  status: DeviceStatus | "rented";
  stock: number;
  storage_gb: number;
};

type CustomerRow = {
  credit_score: number;
  email: string;
  full_name: string;
  id: string;
  is_verified: boolean;
  ktp_img_url: string;
  nik_ktp: string;
  phone: string;
  user_id: string;
};

type RentalRow = {
  customer_id: string;
  device_id: string;
  end_date: string | Date;
  handover_method: Rental["handoverMethod"];
  id: string;
  insurance: boolean;
  is_overdue: boolean;
  order_type: Rental["orderType"];
  payment_status: PaymentStatus;
  start_date: string | Date;
  status: RentalStatus;
  total_cost: number;
  units: number;
};

type ReviewRow = {
  comment: string;
  created_at: string | Date;
  customer_id: string;
  device_id: string;
  id: string;
  rating: number;
  rental_id: string;
  response_from_admin: string | null;
};

type TransactionRow = {
  amount: number;
  created_at: string | Date;
  gateway_ref: string;
  id: string;
  rental_id: string;
  status: Transaction["status"];
  type: Transaction["type"];
};

type LocationLogRow = {
  device_id: string;
  id: string;
  lat: string | number;
  lng: string | number;
  timestamp: string | Date;
};

type CommandLogRow = {
  command_type: CommandType;
  device_id: string;
  id: string;
  status: CommandStatus;
  timestamp: string | Date;
  triggered_by: string;
};

type CustomerSettingsRow = {
  customer_id: string;
  currency: CustomerSettings["currency"];
  email_reminders: boolean;
  language: CustomerSettings["language"];
  privacy_mode: CustomerSettings["privacyMode"];
  updated_at: string | Date;
  whatsapp_enabled: boolean;
};

type AdminUserRow = {
  createdAt: string | Date;
  credit_score: number | null;
  customer_id: string | null;
  customer_verified: boolean | null;
  email: string;
  emailVerified: boolean;
  id: string;
  image: string | null;
  name: string;
  role: UserRole;
  updatedAt: string | Date;
};

type AdminSettingsRow = {
  hide_inactive_mdm: boolean;
  id: AdminSettings["id"];
  ktp_access_policy: AdminSettings["ktpAccessPolicy"];
  late_fine_per_day: number;
  require_security_approval: boolean;
  seasonal_multiplier: string | number;
  updated_at: string | Date;
};

function toIsoDate(value: string | Date) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

function toIsoTimestamp(value: string | Date) {
  return value instanceof Date ? value.toISOString() : value;
}

function mapDevice(row: DeviceRow): Device {
  const status = row.status === "rented" ? "inactive" : row.status;

  return {
    category: row.category ?? "Smartphone",
    id: row.id,
    modelName: row.model_name,
    imei: row.imei,
    serialNumber: row.serial_number,
    storageGb: row.storage_gb,
    batteryHealth: row.battery_health,
    physicalGrade: row.physical_grade,
    status,
    pricePerDay: row.price_per_day,
    salePrice: row.sale_price,
    sellable: row.sellable,
    location: row.location,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    stock: row.stock,
    color: row.color,
    imageUrl: row.image_url,
    mdmDeviceId: row.mdm_device_id,
    findMyStatus: row.find_my_status,
    icloudAccountEmail: row.icloud_account_email ?? "",
    icloudConnectedAt: row.icloud_connected_at ? toIsoTimestamp(row.icloud_connected_at) : "",
    icloudLastSyncAt: row.icloud_last_sync_at ? toIsoTimestamp(row.icloud_last_sync_at) : "",
    lastLatitude: Number(row.last_latitude),
    lastLongitude: Number(row.last_longitude),
    mdmProfileLocked: row.mdm_profile_locked,
    geofenceStatus: row.geofence_status,
  };
}

function mapCustomer(row: CustomerRow): Customer {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    nikKtp: row.nik_ktp,
    ktpImgUrl: row.ktp_img_url,
    isVerified: row.is_verified,
    creditScore: row.credit_score,
  };
}

function mapRental(row: RentalRow): Rental {
  return {
    id: row.id,
    orderType: row.order_type ?? "rental",
    customerId: row.customer_id,
    deviceId: row.device_id,
    startDate: toIsoDate(row.start_date),
    endDate: toIsoDate(row.end_date),
    totalCost: row.total_cost,
    paymentStatus: row.payment_status,
    isOverdue: row.is_overdue,
    status: row.status,
    units: row.units,
    insurance: row.insurance,
    handoverMethod: row.handover_method,
  };
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    rentalId: row.rental_id,
    customerId: row.customer_id,
    deviceId: row.device_id,
    rating: row.rating,
    comment: row.comment,
    responseFromAdmin: row.response_from_admin ?? undefined,
    createdAt: toIsoTimestamp(row.created_at),
  };
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    rentalId: row.rental_id,
    amount: row.amount,
    type: row.type,
    status: row.status,
    gatewayRef: row.gateway_ref,
    createdAt: toIsoTimestamp(row.created_at),
  };
}

function mapLocationLog(row: LocationLogRow): LocationLog {
  return {
    id: row.id,
    deviceId: row.device_id,
    lat: Number(row.lat),
    lng: Number(row.lng),
    timestamp: toIsoTimestamp(row.timestamp),
  };
}

function mapCommandLog(row: CommandLogRow): CommandLog {
  return {
    id: row.id,
    deviceId: row.device_id,
    commandType: row.command_type,
    triggeredBy: row.triggered_by,
    timestamp: toIsoTimestamp(row.timestamp),
    status: row.status,
  };
}

function mapCustomerSettings(row: CustomerSettingsRow): CustomerSettings {
  return {
    customerId: row.customer_id,
    whatsappEnabled: row.whatsapp_enabled,
    emailReminders: row.email_reminders,
    language: row.language,
    currency: row.currency,
    privacyMode: row.privacy_mode,
    updatedAt: toIsoTimestamp(row.updated_at),
  };
}

function mapAdminSettings(row: AdminSettingsRow): AdminSettings {
  return {
    id: row.id,
    seasonalMultiplier: Number(row.seasonal_multiplier),
    lateFinePerDay: row.late_fine_per_day,
    hideInactiveMdm: row.hide_inactive_mdm,
    requireSecurityApproval: row.require_security_approval,
    ktpAccessPolicy: row.ktp_access_policy,
    updatedAt: toIsoTimestamp(row.updated_at),
  };
}

function mapAdminUser(row: AdminUserRow): AdminUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    emailVerified: row.emailVerified,
    role: row.role,
    image: row.image ?? undefined,
    createdAt: toIsoTimestamp(row.createdAt),
    updatedAt: toIsoTimestamp(row.updatedAt),
    customerId: row.customer_id ?? undefined,
    customerVerified: row.customer_verified ?? undefined,
    creditScore: row.credit_score ?? undefined,
  };
}

async function ensureDb() {
  if (!initPromise) {
    initPromise = (async () => {
      await query(`
        CREATE TABLE IF NOT EXISTS customers (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          full_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          nik_ktp TEXT NOT NULL,
          ktp_img_url TEXT NOT NULL,
          is_verified BOOLEAN NOT NULL DEFAULT FALSE,
          credit_score INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS devices (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL DEFAULT 'Smartphone',
          model_name TEXT NOT NULL,
          imei TEXT NOT NULL UNIQUE,
          serial_number TEXT NOT NULL,
          storage_gb INTEGER NOT NULL,
          battery_health INTEGER NOT NULL,
          physical_grade TEXT NOT NULL,
          status TEXT NOT NULL,
          price_per_day INTEGER NOT NULL,
          sale_price INTEGER NOT NULL DEFAULT 0,
          sellable BOOLEAN NOT NULL DEFAULT TRUE,
          location TEXT NOT NULL,
          rating NUMERIC NOT NULL DEFAULT 0,
          review_count INTEGER NOT NULL DEFAULT 0,
          stock INTEGER NOT NULL DEFAULT 0,
          color TEXT NOT NULL,
          image_url TEXT NOT NULL,
          mdm_device_id TEXT NOT NULL,
          find_my_status TEXT NOT NULL,
          icloud_account_email TEXT,
          icloud_connected_at TIMESTAMPTZ,
          icloud_last_sync_at TIMESTAMPTZ,
          last_latitude NUMERIC NOT NULL,
          last_longitude NUMERIC NOT NULL,
          mdm_profile_locked BOOLEAN NOT NULL DEFAULT TRUE,
          geofence_status TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS rentals (
          id TEXT PRIMARY KEY,
          order_type TEXT NOT NULL DEFAULT 'rental',
          customer_id TEXT NOT NULL REFERENCES customers(id),
          device_id TEXT NOT NULL REFERENCES devices(id),
          start_date DATE NOT NULL,
          end_date DATE NOT NULL,
          total_cost INTEGER NOT NULL,
          payment_status TEXT NOT NULL,
          is_overdue BOOLEAN NOT NULL DEFAULT FALSE,
          status TEXT NOT NULL,
          units INTEGER NOT NULL DEFAULT 1,
          insurance BOOLEAN NOT NULL DEFAULT FALSE,
          handover_method TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          rental_id TEXT NOT NULL,
          customer_id TEXT NOT NULL REFERENCES customers(id),
          device_id TEXT NOT NULL REFERENCES devices(id),
          rating INTEGER NOT NULL,
          comment TEXT NOT NULL,
          response_from_admin TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          rental_id TEXT NOT NULL REFERENCES rentals(id),
          amount INTEGER NOT NULL,
          type TEXT NOT NULL,
          status TEXT NOT NULL,
          gateway_ref TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS location_logs (
          id TEXT PRIMARY KEY,
          device_id TEXT NOT NULL REFERENCES devices(id),
          lat NUMERIC NOT NULL,
          lng NUMERIC NOT NULL,
          timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS location_logs_device_timestamp_idx
          ON location_logs(device_id, timestamp DESC);

        CREATE TABLE IF NOT EXISTS command_logs (
          id TEXT PRIMARY KEY,
          device_id TEXT NOT NULL REFERENCES devices(id),
          command_type TEXT NOT NULL,
          triggered_by TEXT NOT NULL,
          timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          status TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS customer_settings (
          customer_id TEXT PRIMARY KEY REFERENCES customers(id),
          whatsapp_enabled BOOLEAN NOT NULL DEFAULT TRUE,
          email_reminders BOOLEAN NOT NULL DEFAULT TRUE,
          language TEXT NOT NULL DEFAULT 'id',
          currency TEXT NOT NULL DEFAULT 'IDR',
          privacy_mode TEXT NOT NULL DEFAULT 'standard',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS admin_settings (
          id TEXT PRIMARY KEY DEFAULT 'owner',
          seasonal_multiplier NUMERIC NOT NULL DEFAULT 1.15,
          late_fine_per_day INTEGER NOT NULL DEFAULT 150000,
          hide_inactive_mdm BOOLEAN NOT NULL DEFAULT TRUE,
          require_security_approval BOOLEAN NOT NULL DEFAULT TRUE,
          ktp_access_policy TEXT NOT NULL DEFAULT 'ops_only',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Smartphone'");
      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS sale_price INTEGER NOT NULL DEFAULT 0");
      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS sellable BOOLEAN NOT NULL DEFAULT TRUE");
      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_account_email TEXT");
      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_connected_at TIMESTAMPTZ");
      await query("ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_last_sync_at TIMESTAMPTZ");
      await query("UPDATE devices SET sale_price = price_per_day * 45 WHERE sale_price = 0");
      await query("ALTER TABLE rentals ADD COLUMN IF NOT EXISTS order_type TEXT NOT NULL DEFAULT 'rental'");
      await query("UPDATE devices SET status = 'inactive' WHERE status = 'rented'");
    })();
  }

  return initPromise;
}

export async function listDevices(filters?: {
  availableOnly?: boolean;
  location?: string;
  maxPrice?: number;
  minRating?: number;
  model?: string;
  stockMode?: "available" | "raw";
  storageGb?: number;
  units?: number;
}) {
  await ensureDb();
  const values: unknown[] = [];
  const clauses: string[] = [];
  const stockExpression =
    filters?.stockMode === "raw"
      ? "d.stock"
      : "GREATEST(d.stock - COALESCE(reserved.reserved_units, 0), 0)::INT";

  if (filters?.availableOnly) {
    clauses.push("d.status = 'available'");
  }
  if (filters?.location) {
    values.push(`%${filters.location.toLowerCase().trim().split(" ")[0]}%`);
    clauses.push(`LOWER(d.location) LIKE $${values.length}`);
  }
  if (filters?.model && filters.model !== "Any item") {
    values.push(filters.model);
    clauses.push(`(d.model_name = $${values.length} OR d.category = $${values.length})`);
  }
  if (filters?.storageGb) {
    values.push(filters.storageGb);
    clauses.push(`d.storage_gb = $${values.length}`);
  }
  if (filters?.maxPrice) {
    values.push(filters.maxPrice);
    clauses.push(`d.price_per_day <= $${values.length}`);
  }
  if (filters?.minRating) {
    values.push(filters.minRating);
    clauses.push(`d.rating >= $${values.length}`);
  }

  const result = await query<DeviceRow>(
    `SELECT
       d.*,
       ${stockExpression} AS stock
     FROM devices d
     LEFT JOIN (
       SELECT device_id, SUM(units)::INT AS reserved_units
       FROM rentals
       WHERE status IN (${stockHoldingRentalStatusSql})
       GROUP BY device_id
     ) reserved ON reserved.device_id = d.id
     ${clauses.length ? `WHERE ${clauses.join(" AND ")}` : ""}
     ORDER BY d.rating DESC, d.price_per_day ASC`,
    values,
  );
  const devices = result.rows.map(mapDevice);

  if (filters?.availableOnly) {
    return devices.filter((device) => device.stock >= (filters.units ?? 1));
  }

  return devices;
}

export async function getDevice(id: string) {
  await ensureDb();
  const result = await query<DeviceRow>(
    `SELECT
       d.*,
       GREATEST(d.stock - COALESCE(reserved.reserved_units, 0), 0)::INT AS stock
     FROM devices d
     LEFT JOIN (
       SELECT device_id, SUM(units)::INT AS reserved_units
       FROM rentals
       WHERE status IN (${stockHoldingRentalStatusSql})
       GROUP BY device_id
     ) reserved ON reserved.device_id = d.id
     WHERE d.id = $1`,
    [id],
  );
  return result.rows[0] ? mapDevice(result.rows[0]) : undefined;
}

export async function createDevice(input: Partial<Device>) {
  await ensureDb();
  const device: Device = {
    id: `device-${Date.now()}`,
    category: input.category ?? "Smartphone",
    modelName: input.modelName ?? "Rental item",
    imei: input.imei ?? `IMEI-${Date.now()}`,
    serialNumber: input.serialNumber ?? `SN-${Date.now()}`,
    storageGb: input.storageGb ?? 128,
    batteryHealth: input.batteryHealth ?? 100,
    physicalGrade: input.physicalGrade ?? "A",
    status: input.status ?? "available",
    pricePerDay: input.pricePerDay ?? 199000,
    salePrice: input.salePrice ?? (input.pricePerDay ?? 199000) * 45,
    sellable: input.sellable ?? true,
    location: input.location ?? "Jakarta Selatan",
    rating: input.rating ?? 0,
    reviewCount: input.reviewCount ?? 0,
    stock: input.stock ?? 1,
    color: input.color ?? "Natural Titanium",
    imageUrl: input.imageUrl ?? "/placeholder-device.jpg",
    mdmDeviceId: input.mdmDeviceId ?? `MDM-${Date.now()}`,
    findMyStatus: input.findMyStatus ?? "online",
    icloudAccountEmail: input.icloudAccountEmail ?? "",
    icloudConnectedAt: input.icloudConnectedAt ?? "",
    icloudLastSyncAt: input.icloudLastSyncAt ?? "",
    lastLatitude: input.lastLatitude ?? -6.2443,
    lastLongitude: input.lastLongitude ?? 106.8009,
    mdmProfileLocked: input.mdmProfileLocked ?? true,
    geofenceStatus: input.geofenceStatus ?? "inside",
  };

  const result = await query<DeviceRow>(
    `INSERT INTO devices
      (id, category, model_name, imei, serial_number, storage_gb, battery_health, physical_grade, status,
       price_per_day, sale_price, sellable, location, rating, review_count, stock, color, image_url, mdm_device_id,
       find_my_status, icloud_account_email, icloud_connected_at, icloud_last_sync_at,
       last_latitude, last_longitude, mdm_profile_locked, geofence_status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
     RETURNING *`,
    [
      device.id,
      device.category,
      device.modelName,
      device.imei,
      device.serialNumber,
      device.storageGb,
      device.batteryHealth,
      device.physicalGrade,
      device.status,
      device.pricePerDay,
      device.salePrice,
      device.sellable,
      device.location,
      device.rating,
      device.reviewCount,
      device.stock,
      device.color,
      device.imageUrl,
      device.mdmDeviceId,
      device.findMyStatus,
      device.icloudAccountEmail || null,
      device.icloudConnectedAt || null,
      device.icloudLastSyncAt || null,
      device.lastLatitude,
      device.lastLongitude,
      device.mdmProfileLocked,
      device.geofenceStatus,
    ],
  );
  return mapDevice(result.rows[0]);
}

export async function updateDevice(
  id: string,
  input: Partial<
    Pick<
      Device,
      | "batteryHealth"
      | "findMyStatus"
      | "icloudAccountEmail"
      | "icloudConnectedAt"
      | "icloudLastSyncAt"
      | "mdmProfileLocked"
      | "pricePerDay"
      | "salePrice"
      | "sellable"
      | "status"
      | "stock"
    >
  >,
) {
  await ensureDb();
  const values: unknown[] = [id];
  const sets: string[] = [];

  const addSet = (column: string, value: unknown) => {
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  };

  if (input.pricePerDay !== undefined) addSet("price_per_day", input.pricePerDay);
  if (input.salePrice !== undefined) addSet("sale_price", input.salePrice);
  if (input.sellable !== undefined) addSet("sellable", input.sellable);
  if (input.status !== undefined) addSet("status", input.status);
  if (input.stock !== undefined) addSet("stock", input.stock);
  if (input.batteryHealth !== undefined) addSet("battery_health", input.batteryHealth);
  if (input.mdmProfileLocked !== undefined) addSet("mdm_profile_locked", input.mdmProfileLocked);
  if (input.findMyStatus !== undefined) addSet("find_my_status", input.findMyStatus);
  if (input.icloudAccountEmail !== undefined) {
    addSet("icloud_account_email", input.icloudAccountEmail || null);
  }
  if (input.icloudConnectedAt !== undefined) {
    addSet("icloud_connected_at", input.icloudConnectedAt || null);
  }
  if (input.icloudLastSyncAt !== undefined) {
    addSet("icloud_last_sync_at", input.icloudLastSyncAt || null);
  }

  if (!sets.length) {
    return getDevice(id);
  }

  const result = await query<DeviceRow>(
    `UPDATE devices
     SET ${sets.join(", ")}
     WHERE id = $1
     RETURNING *`,
    values,
  );
  return result.rows[0] ? mapDevice(result.rows[0]) : undefined;
}

export async function listCustomers() {
  await ensureDb();
  const result = await query<CustomerRow>("SELECT * FROM customers ORDER BY full_name ASC");
  return result.rows.map(mapCustomer);
}

export async function getCustomer(id: string) {
  await ensureDb();
  const result = await query<CustomerRow>("SELECT * FROM customers WHERE id = $1", [id]);
  return result.rows[0] ? mapCustomer(result.rows[0]) : undefined;
}

export async function getCustomerByAuthUser(input: { email?: string; userId?: string }) {
  await ensureDb();
  const result = await query<CustomerRow>(
    "SELECT * FROM customers WHERE user_id = $1 OR email = $2 LIMIT 1",
    [input.userId ?? "", input.email ?? ""],
  );
  return result.rows[0] ? mapCustomer(result.rows[0]) : undefined;
}

export async function getOrCreateCustomerForAuthUser(input: {
  email: string;
  fullName: string;
  userId: string;
}) {
  const existing = await getCustomerByAuthUser({
    email: input.email,
    userId: input.userId,
  });

  if (existing) {
    return existing;
  }

  await ensureDb();
  const result = await query<CustomerRow>(
    `INSERT INTO customers
      (id, user_id, full_name, email, phone, nik_ktp, ktp_img_url, is_verified, credit_score)
     VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE,0)
     RETURNING *`,
    [`cust-${input.userId}`, input.userId, input.fullName, input.email, "", "", ""],
  );

  return mapCustomer(result.rows[0]);
}

export async function updateCustomerProfile(input: {
  customerId: string;
  fullName?: string;
  ktpImgUrl?: string;
  nikKtp?: string;
  phone?: string;
}) {
  await ensureDb();
  const result = await query<CustomerRow>(
    `UPDATE customers
     SET ktp_img_url = COALESCE($2, ktp_img_url),
         nik_ktp = COALESCE($3, nik_ktp),
         full_name = COALESCE($4, full_name),
         phone = COALESCE($5, phone),
         is_verified = CASE
           WHEN $2 IS NOT NULL AND $2 <> ktp_img_url THEN FALSE
           ELSE is_verified
         END
     WHERE id = $1
     RETURNING *`,
    [
      input.customerId,
      input.ktpImgUrl,
      input.nikKtp ?? null,
      input.fullName ?? null,
      input.phone ?? null,
    ],
  );
  return result.rows[0] ? mapCustomer(result.rows[0]) : undefined;
}

export const updateCustomerKtp = updateCustomerProfile;

export async function getCustomerSettings(customerId: string) {
  await ensureDb();
  await query(
    `INSERT INTO customer_settings (customer_id)
     VALUES ($1)
     ON CONFLICT (customer_id) DO NOTHING`,
    [customerId],
  );
  const result = await query<CustomerSettingsRow>(
    "SELECT * FROM customer_settings WHERE customer_id = $1",
    [customerId],
  );
  return result.rows[0] ? mapCustomerSettings(result.rows[0]) : undefined;
}

export async function updateCustomerSettings(
  customerId: string,
  input: Partial<
    Pick<CustomerSettings, "currency" | "emailReminders" | "language" | "privacyMode" | "whatsappEnabled">
  >,
) {
  await ensureDb();
  await query(
    `INSERT INTO customer_settings (customer_id)
     VALUES ($1)
     ON CONFLICT (customer_id) DO NOTHING`,
    [customerId],
  );
  const result = await query<CustomerSettingsRow>(
    `UPDATE customer_settings
     SET whatsapp_enabled = COALESCE($2, whatsapp_enabled),
         email_reminders = COALESCE($3, email_reminders),
         language = COALESCE($4, language),
         currency = COALESCE($5, currency),
         privacy_mode = COALESCE($6, privacy_mode),
         updated_at = NOW()
     WHERE customer_id = $1
     RETURNING *`,
    [
      customerId,
      input.whatsappEnabled ?? null,
      input.emailReminders ?? null,
      input.language ?? null,
      input.currency ?? null,
      input.privacyMode ?? null,
    ],
  );
  return result.rows[0] ? mapCustomerSettings(result.rows[0]) : undefined;
}

export async function getAdminSettings() {
  await ensureDb();
  await query(
    `INSERT INTO admin_settings (id)
     VALUES ('owner')
     ON CONFLICT (id) DO NOTHING`,
  );
  const result = await query<AdminSettingsRow>(
    "SELECT * FROM admin_settings WHERE id = 'owner'",
  );
  return result.rows[0] ? mapAdminSettings(result.rows[0]) : undefined;
}

export async function updateAdminSettings(
  input: Partial<
    Pick<
      AdminSettings,
      | "hideInactiveMdm"
      | "ktpAccessPolicy"
      | "lateFinePerDay"
      | "requireSecurityApproval"
      | "seasonalMultiplier"
    >
  >,
) {
  await ensureDb();
  await query(
    `INSERT INTO admin_settings (id)
     VALUES ('owner')
     ON CONFLICT (id) DO NOTHING`,
  );
  const result = await query<AdminSettingsRow>(
    `UPDATE admin_settings
     SET seasonal_multiplier = COALESCE($1, seasonal_multiplier),
         late_fine_per_day = COALESCE($2, late_fine_per_day),
         hide_inactive_mdm = COALESCE($3, hide_inactive_mdm),
         require_security_approval = COALESCE($4, require_security_approval),
         ktp_access_policy = COALESCE($5, ktp_access_policy),
         updated_at = NOW()
     WHERE id = 'owner'
     RETURNING *`,
    [
      input.seasonalMultiplier ?? null,
      input.lateFinePerDay ?? null,
      input.hideInactiveMdm ?? null,
      input.requireSecurityApproval ?? null,
      input.ktpAccessPolicy ?? null,
    ],
  );
  return result.rows[0] ? mapAdminSettings(result.rows[0]) : undefined;
}

export async function listRentals(filters?: { customerId?: string; status?: RentalStatus }) {
  await ensureDb();
  const values: unknown[] = [];
  const clauses: string[] = [];

  if (filters?.customerId) {
    values.push(filters.customerId);
    clauses.push(`customer_id = $${values.length}`);
  }
  if (filters?.status) {
    values.push(filters.status);
    clauses.push(`status = $${values.length}`);
  }

  const result = await query<RentalRow>(
    `SELECT * FROM rentals ${clauses.length ? `WHERE ${clauses.join(" AND ")}` : ""}
     ORDER BY start_date DESC`,
    values,
  );
  return result.rows.map(mapRental);
}

export async function createRental(input: {
  customerId: string;
  deviceId: string;
  endDate: string;
  handoverMethod?: Rental["handoverMethod"];
  insurance?: boolean;
  orderType?: Rental["orderType"];
  paymentStatus?: PaymentStatus;
  startDate: string;
  units?: number;
}) {
  await ensureDb();
  const device = await getDevice(input.deviceId);
  const customer = await getCustomer(input.customerId);

  if (!device || !customer) {
    return undefined;
  }

  const units = Math.max(input.units ?? 1, 1);
  if (device.stock < units) {
    return undefined;
  }

  const orderType = input.orderType ?? "rental";
  if (orderType === "purchase" && !device.sellable) {
    return undefined;
  }

  const days = getRentalDays(input.startDate, input.endDate);
  const insuranceCost = orderType === "rental" && input.insurance ? 35000 * days * units : 0;
  const totalCost =
    orderType === "purchase"
      ? device.salePrice * units
      : device.pricePerDay * days * units + insuranceCost;
  const rental: Rental = {
    id: `rent-${Date.now()}`,
    orderType,
    customerId: input.customerId,
    deviceId: input.deviceId,
    startDate: input.startDate,
    endDate: input.endDate,
    totalCost,
    paymentStatus: input.paymentStatus ?? "paid",
    isOverdue: false,
    status: "pending_verification",
    units,
    insurance: orderType === "rental" ? input.insurance ?? false : false,
    handoverMethod: input.handoverMethod ?? "delivery",
  };
  const transaction: Transaction = {
    id: `trx-${Date.now()}`,
    rentalId: rental.id,
    amount: totalCost,
    type: "payment",
    status: rental.paymentStatus === "paid" ? "settled" : "pending",
    gatewayRef: `LOOP-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  const rentalResult = await query<RentalRow>(
    `INSERT INTO rentals
      (id, order_type, customer_id, device_id, start_date, end_date, total_cost, payment_status,
       is_overdue, status, units, insurance, handover_method)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     RETURNING *`,
    [
      rental.id,
      rental.orderType,
      rental.customerId,
      rental.deviceId,
      rental.startDate,
      rental.endDate,
      rental.totalCost,
      rental.paymentStatus,
      rental.isOverdue,
      rental.status,
      rental.units,
      rental.insurance,
      rental.handoverMethod,
    ],
  );
  const transactionResult = await query<TransactionRow>(
    `INSERT INTO transactions (id, rental_id, amount, type, status, gateway_ref, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [
      transaction.id,
      transaction.rentalId,
      transaction.amount,
      transaction.type,
      transaction.status,
      transaction.gatewayRef,
      transaction.createdAt,
    ],
  );

  return {
    rental: mapRental(rentalResult.rows[0]),
    transaction: mapTransaction(transactionResult.rows[0]),
  };
}

export async function updateRental(
  id: string,
  input: Partial<Pick<Rental, "status" | "paymentStatus" | "isOverdue" | "handoverMethod">>,
) {
  await ensureDb();
  const current = await query<RentalRow>("SELECT * FROM rentals WHERE id = $1", [id]);
  const result = await query<RentalRow>(
    `UPDATE rentals
     SET status = COALESCE($2, status),
         payment_status = COALESCE($3, payment_status),
         is_overdue = COALESCE($4, is_overdue),
         handover_method = COALESCE($5, handover_method)
     WHERE id = $1
     RETURNING *`,
    [
      id,
      input.status ?? null,
      input.paymentStatus ?? null,
      input.isOverdue ?? null,
      input.handoverMethod ?? null,
    ],
  );
  const updated = result.rows[0];

  if (
    updated &&
    input.status === "completed" &&
    current.rows[0]?.status !== "completed" &&
    updated.order_type === "purchase"
  ) {
    await query("UPDATE devices SET stock = GREATEST(stock - $2, 0) WHERE id = $1", [
      updated.device_id,
      updated.units,
    ]);
  }

  return updated ? mapRental(updated) : undefined;
}

export async function listReviews(deviceId?: string) {
  await ensureDb();
  const result = await query<ReviewRow>(
    `SELECT * FROM reviews ${deviceId ? "WHERE device_id = $1" : ""} ORDER BY created_at DESC`,
    deviceId ? [deviceId] : [],
  );
  return result.rows.map(mapReview);
}

export async function createReview(input: {
  comment: string;
  customerId: string;
  deviceId: string;
  rating: number;
  rentalId: string;
}) {
  await ensureDb();
  const result = await query<ReviewRow>(
    `INSERT INTO reviews
      (id, rental_id, customer_id, device_id, rating, comment, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,NOW())
     RETURNING *`,
    [
      `rev-${Date.now()}`,
      input.rentalId,
      input.customerId,
      input.deviceId,
      Math.min(Math.max(input.rating, 1), 5),
      input.comment,
    ],
  );
  return mapReview(result.rows[0]);
}

export async function listTransactions() {
  await ensureDb();
  const result = await query<TransactionRow>("SELECT * FROM transactions ORDER BY created_at DESC");
  return result.rows.map(mapTransaction);
}

export async function listLocationLogs(deviceId?: string) {
  await ensureDb();
  const result = await query<LocationLogRow>(
    `SELECT * FROM location_logs ${deviceId ? "WHERE device_id = $1" : ""}
     ORDER BY timestamp DESC`,
    deviceId ? [deviceId] : [],
  );
  return result.rows.map(mapLocationLog);
}

export async function listCommandLogs(deviceId?: string) {
  await ensureDb();
  const result = await query<CommandLogRow>(
    `SELECT * FROM command_logs ${deviceId ? "WHERE device_id = $1" : ""}
     ORDER BY timestamp DESC`,
    deviceId ? [deviceId] : [],
  );
  return result.rows.map(mapCommandLog);
}

export async function createCommand(input: {
  commandType: CommandType;
  deviceId: string;
  triggeredBy?: string;
}) {
  await ensureDb();
  const device = await getDevice(input.deviceId);

  if (!device) {
    return undefined;
  }

  const result = await query<CommandLogRow>(
    `INSERT INTO command_logs
      (id, device_id, command_type, triggered_by, timestamp, status)
     VALUES ($1,$2,$3,$4,NOW(),$5)
     RETURNING *`,
    [
      `cmd-${Date.now()}`,
      input.deviceId,
      input.commandType,
      input.triggeredBy ?? "staff_security",
      "queued" satisfies CommandStatus,
    ],
  );
  return mapCommandLog(result.rows[0]);
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await ensureDb();
  const result = await query<{
    active_rentals: string;
    device_count: string;
    gmv: string | null;
    locked_devices: string;
    overdue_units: string;
    verification_queue: string;
  }>(`
    SELECT
      (SELECT COALESCE(SUM(amount), 0) FROM transactions) AS gmv,
      (SELECT COUNT(*) FROM rentals WHERE status = 'active') AS active_rentals,
      (SELECT COUNT(*) FROM rentals WHERE is_overdue = TRUE) AS overdue_units,
      (SELECT COUNT(*) FROM rentals WHERE status = 'pending_verification') AS verification_queue,
      (SELECT COUNT(*) FROM devices WHERE mdm_profile_locked = TRUE) AS locked_devices,
      (SELECT COUNT(*) FROM devices) AS device_count
  `);
  const row = result.rows[0];
  const deviceCount = Number(row.device_count);
  const lockedDevices = Number(row.locked_devices);

  return {
    gmv: Number(row.gmv ?? 0),
    activeRentals: Number(row.active_rentals),
    overdueUnits: Number(row.overdue_units),
    verificationQueue: Number(row.verification_queue),
    mdmHealthyPercent: deviceCount ? Math.round((lockedDevices / deviceCount) * 100) : 0,
  };
}

export async function getFinanceSummary() {
  const transactions = await listTransactions();
  const settled = transactions
    .filter((transaction) => transaction.status === "settled")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const pending = transactions
    .filter((transaction) => transaction.status === "pending")
    .reduce((total, transaction) => total + transaction.amount, 0);

  return { settled, pending, transactions };
}

async function ensureAuthRoleColumn() {
  await query('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT \'customer\'');
}

export async function listAdminUsers() {
  await ensureDb();
  await ensureAuthRoleColumn();
  const result = await query<AdminUserRow>(`
    SELECT
      u.id,
      u.name,
      u.email,
      u."emailVerified",
      COALESCE(u.role, 'customer') AS role,
      u.image,
      u."createdAt",
      u."updatedAt",
      c.id AS customer_id,
      c.is_verified AS customer_verified,
      c.credit_score
    FROM "user" u
    LEFT JOIN customers c ON c.user_id = u.id OR c.email = u.email
    ORDER BY
      CASE COALESCE(u.role, 'customer')
        WHEN 'super_admin' THEN 1
        WHEN 'staff_ops' THEN 2
        WHEN 'staff_security' THEN 3
        ELSE 4
      END,
      u."createdAt" DESC
  `);
  return result.rows.map(mapAdminUser);
}

export async function updateAdminUserRole(userId: string, role: UserRole) {
  return updateAdminUserProfile(userId, { role });
}

export async function updateAdminUserProfile(
  userId: string,
  input: Partial<Pick<AdminUser, "email" | "name" | "role">> & { password?: string },
) {
  await ensureDb();
  await ensureAuthRoleColumn();
  const currentUsers = await query<{ email: string; name: string; role: UserRole }>(
    'SELECT email, name, COALESCE(role, $2) AS role FROM "user" WHERE id = $1 LIMIT 1',
    [userId, "customer"],
  );

  if (!currentUsers.rows[0]) {
    return undefined;
  }

  const nextEmail = input.email?.trim() || currentUsers.rows[0].email;
  const nextName = input.name?.trim() || currentUsers.rows[0].name;
  const nextRole = input.role ?? currentUsers.rows[0].role;

  if (input.password) {
    const password = await hashPassword(input.password);
    const updatedAccount = await query<{ id: string }>(
      `UPDATE account
       SET password = $2,
           "updatedAt" = NOW()
       WHERE "userId" = $1 AND "providerId" = 'credential'
       RETURNING id`,
      [userId, password],
    );
    if (!updatedAccount.rows[0]) {
      await query(
        `INSERT INTO account
          (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
         VALUES ($1,$2,'credential',$2,$3,NOW(),NOW())`,
        [`account-${userId}`, userId, password],
      );
    }
  }

  const result = await query<AdminUserRow>(
    `UPDATE "user" u
     SET name = $2,
         email = $3,
         role = $4,
         "updatedAt" = NOW()
     FROM "user" selected
     LEFT JOIN customers c ON c.user_id = selected.id OR c.email = selected.email
     WHERE u.id = selected.id
       AND u.id = $1
     RETURNING
       u.id,
       u.name,
       u.email,
       u."emailVerified",
       COALESCE(u.role, 'customer') AS role,
       u.image,
       u."createdAt",
       u."updatedAt",
       c.id AS customer_id,
       c.is_verified AS customer_verified,
       c.credit_score`,
    [userId, nextName, nextEmail, nextRole],
  );

  await query(
    `UPDATE customers
     SET full_name = $2,
         email = $3
     WHERE user_id = $1 OR email = $4`,
    [userId, nextName, nextEmail, currentUsers.rows[0].email],
  );

  return result.rows[0] ? mapAdminUser(result.rows[0]) : undefined;
}

export async function createLocationLog(input: Omit<LocationLog, "id" | "timestamp">) {
  await ensureDb();
  const result = await query<LocationLogRow>(
    `INSERT INTO location_logs (id, device_id, lat, lng, timestamp)
     VALUES ($1,$2,$3,$4,NOW())
     RETURNING *`,
    [`loc-${Date.now()}`, input.deviceId, input.lat, input.lng],
  );
  return mapLocationLog(result.rows[0]);
}

export function isDeviceStatus(value: unknown): value is DeviceStatus {
  return value === "available" || value === "inactive" || value === "service";
}

export function isRentalStatus(value: unknown): value is RentalStatus {
  return (
    value === "draft" ||
    value === "pending_verification" ||
    value === "approved" ||
    value === "handover" ||
    value === "active" ||
    value === "overdue" ||
    value === "completed" ||
    value === "cancelled" ||
    value === "rejected"
  );
}
