# Loop Rent Backend MVP

Backend berjalan sebagai Next.js App Router API routes di bawah `/api` dan menggunakan PostgreSQL melalui `pg`.

## Environment
Copy `.env.example` to `.env.local`, then set:

```env
DATABASE_URL="postgres://postgres:postgres@localhost:55432/loop_rent"
DATABASE_SSL="false"
BETTER_AUTH_SECRET="replace-with-a-long-random-secret-at-least-32-chars"
BETTER_AUTH_URL="http://localhost:3000"
```

## Local PostgreSQL

The local development database is expected at `localhost:55432`, database `loop_rent`, user `postgres`, password `postgres`.

Run migrations and seed:

```powershell
npm run db:migrate:seed
```

Tables are also created automatically on the first API call as a development fallback.

The seed script also runs Better Auth migrations, removes the old demo rows, and creates initial app data:

```txt
customer: customer@looprent.test / customer12345
admin: admin@looprent.test / admin12345
units: 5 available rental units
```

## Public And Customer APIs
- `GET /api/health` - health check.
- `GET /api/devices` - list/search devices.
  - Query: `location`, `model`, `storageGb`, `maxPrice`, `minRating`, `availableOnly`, `units`.
- `GET /api/devices/:id` - device detail.
- `GET /api/customers` - mock customers.
- `GET /api/rentals` - list rentals.
  - Query: `customerId`, `status`.
- `POST /api/rentals` - create booking request.
- `PATCH /api/rentals/:id` - update rental status/payment/handover.
- `GET /api/reviews` - list reviews, optionally by `deviceId`.
- `POST /api/reviews` - create customer review.
- `/api/auth/*` - Better Auth email/password endpoints and session routes.

## Admin APIs
- `GET /api/admin/metrics` - dashboard metrics.
- `GET /api/admin/finance` - finance summary and transactions.
- `GET|POST /api/admin/commands` - MDM command logs and command queue placeholder.
- `GET|POST /api/admin/locations` - device location logs.

## Notes
- Data now persists in PostgreSQL.
- Customer/admin frontend screens load from local API routes through `src/lib/api-client.ts`.
- Authentication uses Better Auth with PostgreSQL-backed users, accounts, and sessions.
- Admin pages and `/api/admin/*` routes require a Better Auth user with `role` set to `super_admin`, `staff_ops`, or `staff_security`.
- Payment gateway, file storage, and MDM provider calls are still represented as backend placeholders.
- The MVP domain schema is initialized by `src/lib/server-store.ts` as a development fallback; for production, keep database changes in explicit migrations.
