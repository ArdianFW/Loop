import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import pg from "pg";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

for (const file of [".env.local", ".env"]) {
  const envPath = path.join(root, file);
  if (!fs.existsSync(envPath)) {
    continue;
  }

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]]) {
      continue;
    }
    process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env.local first.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
});

const authOptions = {
  database: pool,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
};

const seedUnits = [
  [
    "unit-ip15pm-jkt-001",
    "Smartphone",
    "iPhone 15 Pro Max",
    "LOOPIMEI150001",
    "LOOP15PM001",
    256,
    98,
    "A",
    "available",
    249000,
    "Jakarta Selatan",
    0,
    0,
    3,
    "Natural Titanium",
    "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1200&q=80",
    "MDM-LOOP-15PM-001",
    "online",
    -6.2443,
    106.8009,
    true,
    "inside",
  ],
  [
    "unit-ip15p-jkt-002",
    "Smartphone",
    "iPhone 15 Pro",
    "LOOPIMEI150002",
    "LOOP15P002",
    128,
    97,
    "A",
    "available",
    219000,
    "Jakarta Pusat",
    0,
    0,
    2,
    "Blue Titanium",
    "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=1200&q=80",
    "MDM-LOOP-15P-002",
    "online",
    -6.1754,
    106.8272,
    true,
    "inside",
  ],
  [
    "unit-ip14pm-bdg-003",
    "Smartphone",
    "iPhone 14 Pro Max",
    "LOOPIMEI140003",
    "LOOP14PM003",
    256,
    94,
    "B+",
    "available",
    189000,
    "Bandung",
    0,
    0,
    2,
    "Deep Purple",
    "https://images.unsplash.com/photo-1678911820864-e2c567c655d7?auto=format&fit=crop&w=1200&q=80",
    "MDM-LOOP-14PM-003",
    "online",
    -6.9175,
    107.6191,
    true,
    "inside",
  ],
  [
    "unit-ip14p-sby-004",
    "Smartphone",
    "iPhone 14 Pro",
    "LOOPIMEI140004",
    "LOOP14P004",
    128,
    92,
    "B+",
    "available",
    169000,
    "Surabaya",
    0,
    0,
    1,
    "Space Black",
    "https://images.unsplash.com/photo-1664478546384-d57ffe74a78c?auto=format&fit=crop&w=1200&q=80",
    "MDM-LOOP-14P-004",
    "online",
    -7.2575,
    112.7521,
    true,
    "inside",
  ],
  [
    "unit-ip13pm-dps-005",
    "Smartphone",
    "iPhone 13 Pro Max",
    "LOOPIMEI130005",
    "LOOP13PM005",
    512,
    90,
    "B",
    "available",
    149000,
    "Bali",
    0,
    0,
    1,
    "Sierra Blue",
    "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=1200&q=80",
    "MDM-LOOP-13PM-005",
    "online",
    -8.6705,
    115.2126,
    true,
    "inside",
  ],
  [
    "unit-sony-a6400-jkt-006",
    "Camera",
    "Sony Alpha A6400 Kit",
    "LOOPCAM640006",
    "LOOPA6400006",
    128,
    96,
    "A",
    "available",
    175000,
    "Jakarta Selatan",
    0,
    0,
    2,
    "Body, 16-50mm lens, battery, charger",
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
    "ASSET-CAM-A6400-006",
    "online",
    -6.2443,
    106.8009,
    true,
    "inside",
  ],
  [
    "unit-dji-mini4-jkt-007",
    "Drone",
    "DJI Mini 4 Pro Fly More",
    "LOOPDRONE4007",
    "LOOPDJI4007",
    128,
    95,
    "A",
    "available",
    225000,
    "Jakarta Pusat",
    0,
    0,
    1,
    "Drone, RC, 3 batteries, charging hub",
    "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
    "ASSET-DRONE-MINI4-007",
    "online",
    -6.1754,
    106.8272,
    true,
    "inside",
  ],
  [
    "unit-epson-w51-bdg-008",
    "Projector",
    "Epson EB-W51 Projector",
    "LOOPPROJ51008",
    "LOOPEB51008",
    0,
    91,
    "B+",
    "available",
    135000,
    "Bandung",
    0,
    0,
    2,
    "WXGA projector, HDMI cable, remote",
    "https://images.unsplash.com/photo-1601944179066-29786cb9d32a?auto=format&fit=crop&w=1200&q=80",
    "ASSET-PROJ-W51-008",
    "online",
    -6.9175,
    107.6191,
    true,
    "inside",
  ],
  [
    "unit-mbp-m2-sby-009",
    "Laptop",
    "MacBook Pro M2 14-inch",
    "LOOPMBPM2009",
    "LOOPMBP14009",
    512,
    93,
    "A",
    "available",
    285000,
    "Surabaya",
    0,
    0,
    1,
    "16GB RAM, charger, sleeve",
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
    "ASSET-LAP-MBP-009",
    "online",
    -7.2575,
    112.7521,
    true,
    "inside",
  ],
  [
    "unit-ps5-dps-010",
    "Game Console",
    "PlayStation 5 Disc Edition",
    "LOOPPS50010",
    "LOOPPS5D010",
    825,
    94,
    "A",
    "available",
    160000,
    "Bali",
    0,
    0,
    1,
    "Console, 2 controllers, HDMI cable",
    "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=80",
    "ASSET-GAME-PS5-010",
    "online",
    -8.6705,
    115.2126,
    true,
    "inside",
  ],
];

async function removeLegacyDummyData() {
  const dummyDeviceIds = [
    "iphone-15-pro-max-1",
    "iphone-15-pro-1",
    "iphone-14-pro-max-1",
    "iphone-14-pro-1",
    "iphone-13-pro-max-1",
  ];
  const dummyCustomerIds = ["cust-1", "cust-2"];
  const dummyEmails = ["nadia@example.com", "raka@example.com"];

  await pool.query("DELETE FROM command_logs WHERE id IN ('cmd-1', 'cmd-2') OR device_id = ANY($1)", [
    dummyDeviceIds,
  ]);
  await pool.query("DELETE FROM location_logs WHERE id IN ('loc-1', 'loc-2') OR device_id = ANY($1)", [
    dummyDeviceIds,
  ]);
  await pool.query("DELETE FROM transactions WHERE rental_id LIKE 'rent-100%'");
  await pool.query("DELETE FROM reviews WHERE id IN ('rev-1', 'rev-2', 'rev-3') OR customer_id = ANY($1)", [
    dummyCustomerIds,
  ]);
  await pool.query("DELETE FROM rentals WHERE id LIKE 'rent-100%' OR customer_id = ANY($1)", [
    dummyCustomerIds,
  ]);
  await pool.query("DELETE FROM customer_settings WHERE customer_id = ANY($1)", [dummyCustomerIds]);
  await pool.query("DELETE FROM customers WHERE id = ANY($1) OR email = ANY($2)", [
    dummyCustomerIds,
    dummyEmails,
  ]);
  await pool.query("DELETE FROM devices WHERE id = ANY($1)", [dummyDeviceIds]);
  await pool.query('DELETE FROM "user" WHERE email = ANY($1)', [dummyEmails]);
}

async function ensureAuthUser(auth, { email, name, password, role }) {
  try {
    await auth.api.signUpEmail({
      body: { email, name, password },
    });
  } catch {
    // Existing seeded account is fine.
  }

  const result = await pool.query('UPDATE "user" SET role = $1 WHERE email = $2 RETURNING id', [
    role,
    email,
  ]);
  return result.rows[0]?.id;
}

async function seedInitialData(auth) {
  const customerUserId = await ensureAuthUser(auth, {
    email: "customer@looprent.test",
    name: "Customer Loop Rent",
    password: "customer12345",
    role: "customer",
  });

  await ensureAuthUser(auth, {
    email: "admin@looprent.test",
    name: "Loop Admin",
    password: "admin12345",
    role: "super_admin",
  });

  if (customerUserId) {
    await pool.query(
      `INSERT INTO customers
        (id, user_id, full_name, email, phone, nik_ktp, ktp_img_url, is_verified, credit_score)
       VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE,0)
       ON CONFLICT (id) DO UPDATE
       SET user_id = EXCLUDED.user_id,
           full_name = EXCLUDED.full_name,
           email = EXCLUDED.email`,
      [
        "cust-customer-loop",
        customerUserId,
        "Customer Loop Rent",
        "customer@looprent.test",
        "",
        "",
        "",
      ],
    );
  }

  for (const unit of seedUnits) {
    const seededUnit = [...unit.slice(0, 10), unit[9] * 45, true, ...unit.slice(10)];
    await pool.query(
      `INSERT INTO devices (id, category, model_name, imei, serial_number, storage_gb, battery_health, physical_grade, status,
        price_per_day, sale_price, sellable, location, rating, review_count, stock, color, image_url, mdm_device_id, find_my_status,
        last_latitude, last_longitude, mdm_profile_locked, geofence_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24)
       ON CONFLICT (id) DO UPDATE
       SET category = EXCLUDED.category,
           model_name = EXCLUDED.model_name,
           storage_gb = EXCLUDED.storage_gb,
           battery_health = EXCLUDED.battery_health,
           physical_grade = EXCLUDED.physical_grade,
           status = EXCLUDED.status,
           price_per_day = EXCLUDED.price_per_day,
           sale_price = EXCLUDED.sale_price,
           sellable = EXCLUDED.sellable,
           location = EXCLUDED.location,
           stock = EXCLUDED.stock,
           color = EXCLUDED.color,
           image_url = EXCLUDED.image_url,
           mdm_device_id = EXCLUDED.mdm_device_id,
           find_my_status = EXCLUDED.find_my_status,
           last_latitude = EXCLUDED.last_latitude,
           last_longitude = EXCLUDED.last_longitude,
           mdm_profile_locked = EXCLUDED.mdm_profile_locked,
           geofence_status = EXCLUDED.geofence_status`,
      seededUnit,
    );
  }

  await pool.query(
    `INSERT INTO customer_settings (customer_id)
     SELECT id FROM customers
     ON CONFLICT (customer_id) DO NOTHING`,
  );
  await pool.query(
    `INSERT INTO admin_settings (id)
     VALUES ('owner')
     ON CONFLICT (id) DO NOTHING`,
  );
}

try {
  const authMigrations = await getMigrations(authOptions);
  await authMigrations.runMigrations();
  await pool.query('ALTER TABLE "user" ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT \'customer\'');

  const migration = fs.readFileSync(path.join(root, "db", "migrations", "001_init.sql"), "utf8");
  await pool.query(migration);
  await removeLegacyDummyData();

  const auth = betterAuth(authOptions);
  await seedInitialData(auth);

  const counts = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM customers) AS customers,
      (SELECT COUNT(*) FROM "user") AS auth_users,
      (SELECT COUNT(*) FROM "user" WHERE role <> 'customer') AS auth_admins,
      (SELECT COUNT(*) FROM devices) AS devices,
      (SELECT COUNT(*) FROM rentals) AS rentals,
      (SELECT COUNT(*) FROM transactions) AS transactions,
      (SELECT COUNT(*) FROM customer_settings) AS customer_settings,
      (SELECT COUNT(*) FROM admin_settings) AS admin_settings
  `);
  console.log("Migration and seed complete:", counts.rows[0]);
} finally {
  await pool.end();
}
