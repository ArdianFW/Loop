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

ALTER TABLE devices ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Smartphone';
ALTER TABLE devices ADD COLUMN IF NOT EXISTS sale_price INTEGER NOT NULL DEFAULT 0;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS sellable BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_account_email TEXT;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_connected_at TIMESTAMPTZ;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS icloud_last_sync_at TIMESTAMPTZ;
UPDATE devices SET sale_price = price_per_day * 45 WHERE sale_price = 0;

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

ALTER TABLE rentals ADD COLUMN IF NOT EXISTS order_type TEXT NOT NULL DEFAULT 'rental';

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
