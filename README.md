# KrishiHaat

**Farm-to-Home Harvest Pre-Order Platform**

KrishiHaat is a full-stack, role-based platform where verified farmer groups and agro-entrepreneurs (Operators) list upcoming harvests before they are picked, and city buyers pre-order the quantity they want and pay online through SSLCommerz. The goal is to reduce middlemen, give farmers confirmed demand before harvest, and give buyers traceable, farm-direct produce. An Admin manages crops, operator verification and platform analytics, and a Google Gemini-powered Harvest Assistant helps buyers find suitable open batches.

## Live deployment

- **Frontend:** https://krishihaat-web-rk.vercel.app/
- **API base URL:** https://krishihaat-server-rk.vercel.app
- **API health check:** https://krishihaat-server-rk.vercel.app/health

## Demo credentials

These accounts are created by the idempotent seed script (`npm run seed` in `api/`). They are for local testing and assignment demonstration only. Override them with `SEED_*` environment variables for any shared deployment.

| Role | Name | Email | Password | Notes |
|---|---|---|---|---|
| Admin | KrishiHaat Admin | `admin@krishihaat.com` | `Admin@1234` | Full admin access: crops, operator verification, users, batches, payments, stats |
| Operator (verified) | Rahim Uddin | `operator@krishihaat.com` | `Operator@1234` | Farm: Barind Mango Growers, Rajshahi |
| Operator (verified) | Karim Sheikh | `operator2@krishihaat.com` | `Operator@1234` | Farm: Padma Fresh Agro, Rajshahi |
| Buyer (User) | Nusrat Jahan | `buyer@krishihaat.com` | `Buyer@1234` | Buyer account with seeded orders and payments |

Seeded data includes 10 crops, 4 accounts, 12 batches (open, sold-out, dispatched, delivered and cancelled), and 11 orders/payments covering paid, failed, cancelled and refund-pending states.

## Current progress

The backend API is implemented and verified against a temporary MongoDB database. On the frontend, the public harvest listing and detail pages are wired to the real API. The remaining frontend dashboards and flows are still being built incrementally.

### Implemented

**Backend (`api/`)**

- Express + TypeScript modular architecture (`routes -> controller -> service -> model/validation`) with CORS, JSON parsing, centralized not-found and error handlers, and `{ success, data/message }` JSON responses
- MongoDB/Mongoose models for users, crops, batches, orders and payments, plus BetterAuth-compatible user/account documents
- JWT middlewares: `verifyToken`, `verifyUser`, `verifyOperator`, `verifyAdmin` and `requireVerifiedOperator` (`401` for missing/invalid token, `403` for wrong role)
- Public and admin crop APIs, including a usage guard that blocks deleting a crop referenced by batches
- Public batch listing with server-side search, category/district filters, sorting and pagination; public batch detail for any batch status
- Verified-operator batch CRUD with ownership checks, edit guards, status transitions (`open -> dispatched | cancelled`, `dispatched -> delivered`) and delete guard for batches with confirmed/dispatched/delivered orders
- Operator batch buyer list and MongoDB aggregation-based operator stats
- Buyer order creation with server-side validation, server-calculated totals, unique `KH-...` transaction IDs, `pending/unpaid` order creation and SSLCommerz payment initialization
- SSLCommerz success/fail/cancel callbacks with server-side Validation API check (`VALID`, `tran_id`, `BDT` currency, cent-precision amount), atomic order claiming and conditional stock decrement via `findOneAndUpdate`; oversold orders are cancelled with `refund_pending` without changing stock
- Buyer order history (`/api/orders/my`) and payment history (`/api/payments/my`)
- Gemini Harvest Assistant endpoint with server-side API key, system instruction and grounded open/in-stock batch context
- Profile endpoints (`GET`/`PATCH /api/users/me`) with restricted editable fields and operator-only `farmName`
- Admin APIs for users, operator verification, batches, payments (with aggregated `VALID` revenue) and aggregated platform stats/revenue by category
- Idempotent database seed script (`npm run seed`) using upserts and BetterAuth-compatible scrypt password hashes

**Frontend (`web/`)**

- Responsive Next.js App Router UI with light/dark themes, English/Bengali localization (`next-intl`), shared layout, navbar, footer, accessible mobile navigation and system pages (`loading`, `error`, `not-found`)
- Public pages: home, `/batches`, `/batches/[id]`, `/about`, `/ai`, `/login`, `/register`
- BetterAuth setup with MongoDB adapter, email/password login and registration route (`/api/auth/register`), optional Google OAuth, session-aware navbar and JWT issuance route (`/api/auth/token`)
- `/batches` listing (`BatchesExplorer`) wired to `GET /api/batches` with URL-synced search/filter/sort, server-side pagination and loading/error/retry states
- `/batches/[id]` detail page wired to `GET /api/batches/:id` with React request memoization, Suspense skeleton, dynamic metadata/Open Graph/Twitter tags, JSON-LD Product structured data and `notFound()` handling
- Shared typed API client (`web/src/lib/api.ts`) and `ApiBatch -> Batch` adapter (`web/src/lib/batches.ts`)
- SEO metadata, `sitemap.ts`, `robots.ts` and public site configuration

### Frontend work still pending

The following UI parts are not yet wired to the real API or do not exist yet. Until they are complete, the live project is a work in progress and should not be treated as a finished assignment submission.

- Homepage "Latest Harvests" section and homepage JSON-LD still use mock data (`web/src/data/mockBatches.ts`)
- `/ai` chat UI (`AiGuideChat`) still uses local demo replies and calls the old `/api/ai/harvest-guide` path without a buyer Bearer token; it needs wiring to `POST /api/ai/harvest-assistant`
- Batch detail "Pre-order now" checkout flow is not connected to `POST /api/orders` or the SSLCommerz `gatewayUrl` redirect
- Payment result pages `/payment/success`, `/payment/fail` and `/payment/cancel` (the backend callbacks already redirect there) do not exist yet
- Buyer, Operator and Admin dashboards (`/dashboard/...`) and role-based route protection do not exist yet
- Operator batch create/edit/status/delete UI and batch buyer-list UI are not built
- Admin crop, user verification, batch and payment management UI are not built
- Buyer profile UI (`GET`/`PATCH /api/users/me`), order history UI and payment history UI are not built
- Password recovery/reset is not implemented
- No automated test suite or CI pipeline is configured yet; backend verification has been done with manual/API and temporary-database checks plus mocked-fetch tests for SSLCommerz and Gemini

## Key features (assignment scope)

1. **Role-based authentication and authorization** — Buyer (`user`), Operator and Admin roles; BetterAuth sessions with MongoDB; application JWT issued by Next.js and verified on Express.
2. **Harvest batch marketplace** — Public open-batch browsing with search/filter/sort/pagination; operator-owned batch management with status lifecycle and safety guards.
3. **Pre-orders and online payments** — Server-validated orders, unique transaction IDs, SSLCommerz checkout initialization and validated callbacks with atomic stock allocation and oversell protection.
4. **Admin operations** — Crop management, operator verification, user/batch/payment oversight and MongoDB aggregation analytics.
5. **Operator analytics** — Aggregation-based totals for batches, open batches, kg sold and valid payment revenue.
6. **AI Harvest Assistant** — Google Gemini chatbot endpoint on the Express server, grounded in real open/in-stock batch data. It is intended for buyers to ask about crops, districts, prices, minimum orders, delivery charges and harvest dates; the Gemini key stays server-side only. The public `/ai` page UI wiring is still pending.
7. **Reliable demo data** — Idempotent seed script for deterministic accounts, crops, batches, orders and payments.

## Tech stack

### Frontend (`web/`)

- Next.js 16 (App Router, Cache Components, Partial Prefetching, React Compiler) with React 19 and TypeScript
- Tailwind CSS v4 with `@tailwindcss/turbopack`
- BetterAuth + MongoDB adapter (`better-auth`, `mongodb`)
- `next-intl` (English and Bengali), `next-themes` (light/dark)
- `motion` (animations), `lucide-react` (icons), `radix-ui`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`
- `jsonwebtoken` / `jose` for JWT handling
- `eslint` + `eslint-config-next` for linting

### Backend (`api/`)

- Node.js, Express 5, TypeScript
- MongoDB with Mongoose
- Zod validation
- `jsonwebtoken` for Bearer JWT verification
- `dotenv` for environment configuration
- `cors` for allowed frontend origin
- SSLCommerz (REST API via server-side `fetch`) and Google Gemini API (REST API via server-side `fetch`)

### npm packages used

**API `dependencies`:** `cors`, `dotenv`, `express`, `jsonwebtoken`, `mongoose`, `zod`

**API `devDependencies`:** `typescript`, `@types/cors`, `@types/express`, `@types/jsonwebtoken`, `@types/node`

**Web `dependencies`:** `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `next-intl`, `next-themes`, `motion`, `lucide-react`, `radix-ui`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`, `jsonwebtoken`, `@types/jsonwebtoken`, `jose`

**Web `devDependencies`:** `typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`, `@types/node`, `@types/react`, `@types/react-dom`

## Project structure

```text
krishihaat/
  api/
    src/
      app.ts                  # Express app and router mounting
      server.ts               # DB connection + server start
      config/                 # env + database connection
      middlewares/            # auth, error handling
      modules/
        admin/                # admin users, verification, batches, payments, stats
        ai/                   # Gemini harvest assistant
        auth/                 # JWT-protected role check endpoints
        batch/                # public + operator batch APIs
        crop/                 # public + admin crop APIs
        dashboard/            # placeholder (empty routes file)
        health/               # health endpoint
        operator/             # operator stats
        order/                # buyer order creation + history
        payment/              # SSLCommerz callbacks + buyer history
        user/                 # current user profile
      seed/                   # idempotent demo data seed script
    .env.example
    package.json
  web/
    messages/                 # en.json, bn.json translations
    src/
      app/                    # App Router pages and auth API routes
      components/             # homepage, batches, auth, ai, preferences, shared UI
      data/                   # mock batch data still used by pending UI
      i18n/                   # next-intl configuration
      lib/                    # api client, batches adapter, BetterAuth, site config
      types/                  # shared TypeScript types
    .env.example
    next.config.ts
    package.json
  docs/
    requirements/             # analysis, requirements review, system design
  README.md
```

## Environment variables

Never commit real `.env` or `.env.local` files. Only placeholders belong in examples or documentation. The Gemini API key must remain on the API server only.

### API (`api/.env`)

`api/.env.example` contains the base variables. Add the SSLCommerz, Gemini and optional seed variables to your local `api/.env`.

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `PORT` | No | `5000` | API port |
| `MONGODB_URI` | Yes for DB features | Not set | MongoDB connection string |
| `MONGODB_DB_NAME` | No | `krishihatt` | Database shared by API and BetterAuth |
| `CLIENT_ORIGIN` | No | `http://localhost:3000` | Allowed frontend CORS origin and payment redirect base |
| `JWT_SECRET` | Yes | Not set | Shared secret with the web app for Bearer JWT verification |
| `SSLCOMMERZ_STORE_ID` | Yes for payments | Not set | SSLCommerz sandbox/live store ID |
| `SSLCOMMERZ_STORE_PASS` | Yes for payments | Not set | SSLCommerz sandbox/live store password |
| `SSLCOMMERZ_STORE_IS_LIVE` | No | `false` | Set `true` only for live SSLCommerz credentials |
| `GEMINI_API_KEY` | Yes for AI | Not set | Google Gemini API key (server-side only) |
| `GEMINI_AI_MODEL` | No | `gemini-2.0-flash` | Gemini model name |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | No | Demo defaults | Override seeded admin account |
| `SEED_OPERATOR_EMAIL`, `SEED_OPERATOR_PASSWORD` | No | Demo defaults | Override seeded verified operator account 1 |
| `SEED_OPERATOR2_EMAIL`, `SEED_OPERATOR2_PASSWORD` | No | Demo defaults | Override seeded verified operator account 2 |
| `SEED_BUYER_EMAIL`, `SEED_BUYER_PASSWORD` | No | Demo defaults | Override seeded buyer account |

Example `api/.env` placeholders:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/?retryWrites=true&w=majority
MONGODB_DB_NAME=krishihatt
CLIENT_ORIGIN=http://localhost:3000
JWT_SECRET=<long-random-shared-jwt-secret>
SSLCOMMERZ_STORE_ID=<your-sslcommerz-store-id>
SSLCOMMERZ_STORE_PASS=<your-sslcommerz-store-password>
SSLCOMMERZ_STORE_IS_LIVE=false
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_AI_MODEL=gemini-2.0-flash
```

### Frontend (`web/.env.local`)

`web/.env.example` contains the shared placeholders. Also set `BETTER_AUTH_TRUSTED_ORIGIN` to your production frontend domain when deployed if it differs from `BETTER_AUTH_URL`.

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `NEXT_PUBLIC_API_URL` | Recommended | `http://localhost:5000` in code | Express API base URL used by browser/server API client |
| `NEXT_PUBLIC_SITE_URL` | No | `https://krishihaat.vercel.app` in code | Canonical site URL for metadata/sitemap |
| `MONGODB_URI` | Yes | Not set | MongoDB connection string for BetterAuth |
| `MONGODB_DB_NAME` | No | `krishihatt` | Database shared with the API |
| `BETTER_AUTH_SECRET` | Yes | Not set | BetterAuth session signing secret |
| `BETTER_AUTH_URL` | Recommended | Not set | BetterAuth canonical local/production URL |
| `BETTER_AUTH_TRUSTED_ORIGIN` | Production | Not set | Additional trusted origin for BetterAuth |
| `JWT_SECRET` | Yes | Not set | Must match `api/.env` `JWT_SECRET` so the API accepts issued tokens |
| `GOOGLE_CLIENT_ID` | For Google OAuth | Not set | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google OAuth | Not set | Google OAuth client secret |

Example `web/.env.local` placeholders:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/?retryWrites=true&w=majority
MONGODB_DB_NAME=krishihatt
BETTER_AUTH_SECRET=<long-random-secret>
BETTER_AUTH_URL=http://localhost:3000
JWT_SECRET=<same-value-as-api-JWT_SECRET>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
```

## Run locally

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB database/URI (local MongoDB or MongoDB Atlas)
- SSLCommerz sandbox credentials (for order/payment testing)
- Google Gemini API key (for the harvest assistant)

### 1. Seed and start the API

```powershell
cd api
npm install
Copy-Item .env.example .env
# Edit .env with real values and add SSLCOMMERZ_* and GEMINI_* variables
npm run seed
npm run dev
```

The API runs at `http://localhost:5000`; health check: `http://localhost:5000/health`.

`npm run dev` builds TypeScript once and runs `node --watch dist/server.js`. `npm run seed` builds and then seeds the database idempotently with upserts; it does not drop existing data.

> Testing tip: use a separate database name such as `MONGODB_DB_NAME=krishihatt_test` when running destructive or experimental checks, and drop that temporary database afterwards.

### 2. Start the frontend

Open a second terminal:

```powershell
cd web
npm install
Copy-Item .env.example .env.local
# Edit .env.local with real values (JWT_SECRET must match api/.env)
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Available scripts

### API (`api/`)

```powershell
npm run dev      # Build, then start server with node --watch
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled server (dist/server.js)
npm run seed     # Build, then seed demo accounts, crops, batches, orders, payments
```

### Frontend (`web/`)

```powershell
npm run dev      # Start Next.js development server
npm run build    # Production build + TypeScript checks
npm run lint     # Run ESLint
npm start        # Start production server
```

## API overview

Base URL (local): `http://localhost:5000`. Protected routes expect `Authorization: Bearer <token>` issued by the web app at `/api/auth/token`.

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | API health response |

### Auth and roles

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/auth/me` | Any valid token | Returns current token user context |
| `GET` | `/api/auth/user-only` | Buyer | Buyer role check (`verifyUser`) |
| `GET` | `/api/auth/operator-only` | Operator | Operator role check |
| `GET` | `/api/auth/admin-only` | Admin | Admin role check |

### Crops

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/crops` | Public | Active crops list |
| `POST` | `/api/crops` | Admin | Create crop |
| `PATCH` | `/api/crops/:id` | Admin | Update crop |
| `PATCH` | `/api/crops/:id/status` | Admin | Activate/deactivate crop (`isActive`) |
| `DELETE` | `/api/crops/:id` | Admin | Delete crop; blocked if used by batches |

### Harvest batches

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/batches` | Public | Open batches (including sold-out); query: `search`, `category`, `district`, `sort` (`price-asc`, `price-desc`, `harvest-asc`), `page`, `limit` (default 9, max 50) |
| `GET` | `/api/batches/:id` | Public | Batch detail for any status; `400` invalid ID, `404` missing |
| `POST` | `/api/batches` | Verified operator | Create batch using an active crop |
| `PATCH` | `/api/batches/:id` | Verified operator (owner) | Update open batch; guards sold quantity and minimum order |
| `DELETE` | `/api/batches/:id` | Verified operator (owner) | Delete batch; blocked if confirmed/dispatched/delivered orders exist |
| `PATCH` | `/api/batches/:id/status` | Verified operator (owner) | Transition status; cascades order statuses and refund-pending for paid confirmed orders on cancellation |
| `GET` | `/api/batches/:id/orders` | Verified operator (owner) | Buyer order list for a batch |

### Orders and payments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Buyer | Validate and create order, calculate total, generate `KH-...` transaction ID, initialize SSLCommerz, return `{ order, gatewayUrl }` |
| `GET` | `/api/orders/my` | Buyer | Current buyer's orders, newest first |
| `GET` | `/api/payments/my` | Buyer | Current buyer's payments, newest first |
| `POST` | `/api/payment/success` | Public callback | SSLCommerz success: validate via Validation API, atomically claim order and decrement stock; redirect to frontend result page |
| `POST` | `/api/payment/fail` | Public callback | SSLCommerz fail: mark unpaid order failed, write `FAILED` payment, redirect |
| `POST` | `/api/payment/cancel` | Public callback | SSLCommerz cancel: mark unpaid order failed, write `CANCELLED` payment, redirect |

### AI, users, operator and admin

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/ai/harvest-assistant` | Buyer | Gemini Harvest Assistant; body `{ message }` (2-600 chars), returns `{ success: true, reply }` |
| `GET` | `/api/users/me` | Any valid token | Current user profile |
| `PATCH` | `/api/users/me` | Any valid token | Update `name`, `image`, `phone`, `district`, `address`; `farmName` only for operators; email/role/isVerified are read-only |
| `GET` | `/api/operator/stats` | Operator | Aggregated stats: total/open batches, kg sold, `VALID` payment revenue for the token operator |
| `GET` | `/api/admin/users` | Admin | List users; optional `role` filter (`user`, `operator`, `admin`) |
| `PATCH` | `/api/admin/users/:id/verify` | Admin | Set operator verification (`{ isVerified: boolean }`) on an operator account |
| `GET` | `/api/admin/batches` | Admin | List all batches; optional `status` filter |
| `GET` | `/api/admin/payments` | Admin | List payments; optional `status` filter; also returns aggregated `totalValidRevenue` |
| `GET` | `/api/admin/stats` | Admin | Aggregated users/operators/pending operators/batches/valid revenue/revenue by category |

API responses follow the shared shape `{ "success": true, "data": ... }`, `{ "success": true, "message": "..." }` or `{ "success": false, "message": "..." }`.

## Build and verify

Build the API:

```powershell
cd api
npm run build
```

Lint and build the frontend:

```powershell
cd web
npm run lint
npm run build
```

Notes:

- The frontend currently logs a non-fatal `/api/auth/token` `connection()` prerender message during `next build`; the build still exits successfully.
- Real SSLCommerz sandbox HTTP calls could not be reached from the development environment used for backend verification; payment callback logic was verified with a mocked SSLCommerz fetch layer plus a temporary MongoDB database.
- Gemini network calls were likewise verified with mocked-fetch tests rather than depending on live API availability.
- No automated test suite is configured yet.

## Next implementation priorities

1. Wire homepage latest batches and homepage JSON-LD to `GET /api/batches`
2. Wire `/ai` chat UI to `POST /api/ai/harvest-assistant` with buyer Bearer token and proper auth/error states
3. Build the batch pre-order form and SSLCommerz `gatewayUrl` redirect flow
4. Add `/payment/success`, `/payment/fail` and `/payment/cancel` result pages
5. Build protected Buyer, Operator and Admin dashboards with role redirects/forbidden handling
6. Build operator batch management, batch buyers list, status controls and delete confirmation modals
7. Build admin crop management, operator verification, batches, payments and analytics dashboards
8. Build buyer profile, order history and payment history UI
9. Wire toast notifications and confirmation modals consistently across all create/update/delete/status actions
10. Add automated tests, CI checks, production env/trusted-origin verification and final deployment smoke tests

## Project documentation

- [Requirements analysis](docs/requirements/INITIAL_ANALYSIS.md)
- [Requirements review](docs/requirements/REQUIREMENTS_REVIEW.md)
- [System architecture and technical design](docs/requirements/SYSTEM_DESIGN.md)
- Assignment specification: [assignment/assignment-10-requirements.pdf](assignment/assignment-10-requirements.pdf)
