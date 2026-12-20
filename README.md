# 🌾 KrishiHaat

### Farm-to-Home Harvest Pre-Order Platform

> **Pre-order the next harvest directly from verified Bangladeshi farmer groups — before it is picked.**

KrishiHaat connects verified farmers and city buyers through a transparent pre-order marketplace. Farmers know their demand before harvest, buyers get traceable produce at a fair price, and every order moves through a real payment and fulfilment lifecycle.

[![Live Site](https://img.shields.io/badge/Live%20Site-krishihaat--web--rk.vercel.app-2ea44f?style=for-the-badge&logo=vercel&logoColor=white)](https://krishihaat-web-rk.vercel.app/)
[![API](https://img.shields.io/badge/API-krishihaat--server--rk.vercel.app-000000?style=for-the-badge&logo=express&logoColor=white)](https://krishihaat-server-rk.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![BetterAuth](https://img.shields.io/badge/Auth-BetterAuth-6C47FF?style=for-the-badge)](https://www.better-auth.com/)
[![SSLCommerz](https://img.shields.io/badge/Payments-SSLCommerz-E21317?style=for-the-badge)](https://www.sslcommerz.com/)
[![Gemini](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

**Quick links:** [Live demo](https://krishihaat-web-rk.vercel.app/) · [API health](https://krishihaat-server-rk.vercel.app/health) · [Server code](./api) · [Client code](./web) · [Full repository](https://github.com/rezasdsju/krishihaat)

---

## 🔑 Demo accounts

| Role | Email | Password | What to try |
|---|---|---|---|
| **Admin** | `admin@krishihaat.com` | `Admin@1234` | Crops, operator verification, all batches, transactions, analytics |
| **Operator** (verified) | `operator@krishihaat.com` | `Operator@1234` | Add a batch, manage stock, dispatch/deliver, view buyer list |
| **Buyer** | `buyer@krishihaat.com` | `Buyer@1234` | Browse, pre-order, pay in sandbox, order and payment history |

> Seeded demo accounts for the live demo. Override with `SEED_*` environment variables for a shared deployment.

---

## ✨ Why KrishiHaat exists

In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish often pass through **three to four middlemen** before reaching a city buyer. Farmers earn less, buyers pay more, and the product loses its traceability.

KrishiHaat fixes that with a **pre-order-first** model:

- **Farmers** publish an upcoming harvest and know demand before picking.
- **Buyers** reserve exactly the quantity they want from a verified farm.
- **Payments** are validated online through SSLCommerz before stock is allocated.
- **Admins** verify operators and monitor the platform with live analytics.
- **AI** helps buyers discover suitable open batches from real inventory — not invented listings.

---

## 🚀 What makes it stand out

| Highlight | Why it matters |
|---|---|
| **Verified-only supply chain** | Only admin-verified operators can publish batches; every role guard resolves the live account from MongoDB. |
| **Real payment lifecycle** | Order → SSLCommerz gateway → server-side validation → confirmed/paid order → stock update. Fail, cancel and refund-pending paths are handled. |
| **Oversell-proof inventory** | Stock is decremented with one atomic conditional MongoDB update. Two buyers paying for the last kilogram cannot push stock below zero. |
| **AI grounded in live inventory** | The Harvest Assistant receives the current open/in-stock batch list and is instructed never to invent prices, farms or availability. |
| **Server-side marketplace engine** | Search, category/district filters, three sort modes and pagination all run in MongoDB — not in the browser. |
| **Role-specific dashboards** | Buyer, Operator and Admin each get a tailored dashboard, with wrong-role and logged-out protection. |
| **Bilingual + theme-aware UI** | Full English/Bangla copy and light/dark themes across the public site and dashboards. |
| **Demo data that tells a story** | Seed data covers open, sold-out, dispatched, delivered and cancelled batches plus paid, failed, cancelled and refund-pending orders. |

---

## 📊 At a glance

| Metric | Value |
|---|---:|
| User roles | **3** — Buyer, Operator, Admin |
| Core MongoDB collections | **5** — user, crops, batches, orders, payments |
| Districts supported | **64** |
| Batches per page | **9** (server-side pagination) |
| Search / filter / sort | **100% server-side**, URL-synced |
| Languages | **2** — English, বাংলা |
| Themes | **2** — light, dark |
| Seeded batches | **12** across every lifecycle state |
| Seeded payments | **11** — 9 VALID, 1 FAILED, 1 CANCELLED |

---

## 🧭 3-minute demo tour

### 1. As a Buyer
1. Open **[/batches](https://krishihaat-web-rk.vercel.app/batches)** and search/filter by crop, category or district.
2. Open a harvest detail page and check the stock progress, operator summary and live price summary.
3. Choose a quantity and place a pre-order. The server recalculates the total and redirects to the SSLCommerz sandbox.
4. After payment, view the result page and the order/payment history in the buyer dashboard.

### 2. As an Operator
1. Log in with the verified operator account.
2. See aggregation-powered stats: batches, open batches, kg sold and revenue.
3. Create a batch from an active crop, then edit it while it is open.
4. Move a batch **Open → Dispatched → Delivered**, or cancel it and watch paid orders become **Refund Pending**.
5. Open **Orders** on a batch to see the buyer list and summary.

### 3. As an Admin
1. Verify or unverify an operator from **Users**.
2. Create, edit, activate/deactivate or delete crops (deletion is blocked when a crop is in use).
3. Review all batches, filter by status, inspect every transaction and see total valid revenue.
4. View the aggregation-powered revenue-by-category chart on the overview.

### 4. AI Harvest Assistant
Open **[/ai](https://krishihaat-web-rk.vercel.app/ai)** as a buyer and ask something like:

> “Suggest an open vegetable batch under 100 BDT per kg.”

The reply is generated from the live batch list, with the Gemini key kept on the server only.

---

## 🧩 Core features

### Buyer experience
- Email/password and Google sign-in with role-aware redirects.
- Public harvest marketplace with search, category/district filters, sorting and pagination.
- Rich batch detail page: image, crop/category, description, district, harvest date, price, minimum order, delivery charge, stock progress and operator summary.
- Pre-order form with read-only buyer identity, phone, delivery district/address, quantity controls and a live price summary.
- Sold-out, closed and harvest-passed states with clear reasons and disabled actions.
- Homepage highlights open harvests that still have stock (`GET /api/batches?inStock=true`).
- Signing out returns to the homepage with a confirmation toast.
- SSLCommerz checkout with success, failure, cancellation and refund-pending result pages.
- Buyer dashboard: total orders, active orders, kg purchased, total spent, order history with status filters, and payment history.
- Editable profile: name, photo URL, phone, district, address.
- Harvest Assistant chatbot grounded in real open batches.

### Operator experience
- Verification banner and blocked Add Batch page until the admin verifies the account.
- Aggregation stats: total batches, open batches, kg sold and valid-payment revenue.
- Batch creation from active crops with server-validated fields.
- Edit only while open; total kg cannot drop below already-sold quantity.
- Delete only when no confirmed/dispatched/delivered orders exist, with a confirmation modal.
- Status lifecycle with automatic order cascades:
  - `open → dispatched` → confirmed orders become dispatched
  - `dispatched → delivered` → dispatched orders become delivered
  - `open → cancelled` → confirmed orders become cancelled with `refund_pending`
- Per-batch buyer list with contact details, quantities, amounts and order/payment statuses.

### Admin experience
- Aggregation overview: total users, operators (including pending verification), batches and valid revenue.
- Revenue-by-category chart built from a MongoDB aggregation pipeline.
- Crop CRUD with activate/deactivate and a “used by batch” delete guard.
- User directory with role filter and operator verify/unverify actions.
- Read-only batch monitoring with status filters.
- Full transaction ledger with status filters and total valid revenue.

### Platform-wide
- Shared dashboard shell with collapsible sidebar, top bar, role badge, theme toggle and home link.
- Protected dashboard routes; logged-out users go to login, wrong-role users are sent to their own dashboard.
- Custom loading skeletons, error boundary, farm-themed 404 and empty states.
- Styled toast feedback and confirmation modals for destructive actions.
- Responsive layouts for mobile, tablet and desktop.
- Accessibility touches: skip link, ARIA labels, keyboard-friendly navigation and reduced-motion support.

---

## 🛡️ Engineering highlights

### 1. Modular Express architecture
Feature-based modules follow a consistent **route → controller → service → validation → model** flow:

```
auth · user · crop · batch · order · payment · operator · admin · ai · health
```

The five core collections — **users, crops, batches, orders, payments** — each have a dedicated Mongoose model with indexes and validation.

### 2. Authentication and authorization
- **BetterAuth** with the MongoDB adapter and additional profile fields (`role`, `phone`, `district`, `address`, `farmName`, `isVerified`).
- Server-side registration normalization: only `user` or `operator` can be created; admin cannot be self-selected.
- Next.js issues a 7-day application **JWT** after login; Express verifies issuer, audience and signature.
- Role-guard middleware resolves the current role from MongoDB on every protected request, so role changes and verification updates take effect immediately.
- Role guards return **401** for missing/invalid tokens or unknown accounts and **403** for wrong roles.
- Operator write routes additionally require `isVerified` and a non-empty `farmName` in MongoDB.
- Google OAuth is wired through BetterAuth with the user role by default.

### 3. Server-side marketplace query engine
- Regex-escaped search across batch title and crop name.
- Category and district filters, plus an `inStock=true` filter that excludes sold-out batches.
- Sort modes: price ascending, price descending, earliest harvest.
- Pagination with `skip`/`limit` and a total count.
- Filters stay in the URL, so reload and back/forward preserve results.
- Changing a filter resets pagination to page 1.

### 4. Payment and inventory integrity
- The client never sends the order total; the server calculates `quantityKg × pricePerKg + deliveryCharge`.
- Every order gets a unique `KH-...` transaction ID.
- SSLCommerz success callbacks are validated through the Validation API, including `tran_id`, `VALID` status, `BDT` currency and cent-precision amount matching.
- Duplicate/replayed callbacks are handled idempotently.
- Stock is decremented with one conditional atomic update:

```ts
BatchModel.findOneAndUpdate(
  {
    _id: order.batchId,
    status: "open",
    availableKg: { $gte: order.quantityKg },
  },
  { $inc: { availableKg: -order.quantityKg } },
);
```

- If the conditional update returns `null`, the order becomes **cancelled / refund_pending** while the valid payment record is retained for refund handling.
- Fail and cancel callbacks create `FAILED` / `CANCELLED` payment records and redirect to friendly result pages.

### 5. Fulfilment cascade
Batch status transitions are validated server-side, and order statuses follow automatically. Delivered and cancelled batches are final. This keeps batch and order state consistent without client-side trust.

### 6. Aggregation-powered dashboards
Operator and Admin overviews use MongoDB aggregation pipelines (`$match`, `$group`, `$sum`, `$lookup`, `$project`, `$sort`) for:
- total/open batches,
- kg sold,
- valid-payment revenue,
- user/operator counts,
- pending operator verification,
- revenue by crop category.

### 7. Grounded AI
- Gemini API key lives only in the Express environment.
- The client calls the platform’s own `/api/ai/harvest-assistant` endpoint with a buyer JWT.
- Up to 50 open, in-stock batches are sent as structured context.
- A strict system instruction keeps the assistant on topic and prevents invented listings.
- Rate-limit, upstream, empty-response and configuration failures return friendly messages.

### 8. Production-minded deployment
- Separate `api/` and `web/` deployments on Vercel.
- CORS and BetterAuth trusted origins driven by environment variables.
- Payment callback URLs derive from the deployed server host, never localhost.
- Database connection is enforced through middleware so serverless requests cannot bypass initialization.
- `.env` files are never committed; only placeholder examples are included.

### 9. Demo data as infrastructure
The idempotent seed script uses upserts and BetterAuth-compatible password hashing, producing a repeatable dataset that exercises every important state — perfect for demos and manual QA.

---

## 🌟 Unique touches

- **AI that cannot hallucinate inventory** — the assistant is constrained to the live open-batch list.
- **Oversell protection by construction** — not a JavaScript read-modify-write, but one atomic conditional update.
- **Every lifecycle state is visible** — open, sold out, dispatched, delivered and cancelled batches; paid, failed, cancelled and refund-pending orders.
- **Database-backed role guards** — every role check resolves the live account in MongoDB; operator writes additionally enforce verification and farm name.
- **Realistic payment edge cases** — replay protection, amount mismatch, validation failure, sold-out refund path.
- **Bilingual design system** — 630+ translated strings across English and Bangla with matching key parity.
- **Custom organic visual identity** — warm field tones, lime accents, motion-led sections and consistent card/button language.
- **Safety guards everywhere** — crop deletion blocked when in use, batch edit/delete guards, confirmation modals.
- **URL-first marketplace UX** — shareable, reload-safe search/filter/sort/page state.

---

## 🏗️ Architecture

```mermaid
flowchart LR
  Buyer["Buyer"] --> Web["Next.js App Router"]
  Operator["Operator"] --> Web
  Admin["Admin"] --> Web

  Web -->|BetterAuth session| Auth["BetterAuth + MongoDB adapter"]
  Auth --> DB[(MongoDB)]

  Web -->|Bearer JWT| API["Express API"]
  API --> DB
  API -->|Validate payment| SSL["SSLCommerz"]
  API -->|Harvest Assistant| Gemini["Google Gemini"]

  SSL -->|success / fail / cancel| API
  API -->|redirect| Web
```

**Data flow:** Next.js handles sessions and issues JWTs. Express owns business logic, validation and database writes. BetterAuth and the API share the same MongoDB `user` collection, so profile updates are reflected in the session and dashboards.

---

## 🗂️ Monorepo layout

```text
krishihaat/
├── api/                         # Express + TypeScript API
│   └── src/
│       ├── app.ts               # App, CORS, routes, API info
│       ├── config/              # Environment + cached DB connection
│       ├── middlewares/         # JWT, roles, DB guard, errors
│       ├── modules/
│       │   ├── auth/            # Token context + role probes
│       │   ├── user/            # Profile model + endpoints
│       │   ├── crop/            # Admin crop CRUD
│       │   ├── batch/           # Marketplace + operator management
│       │   ├── order/           # Buyer pre-orders
│       │   ├── payment/         # SSLCommerz callbacks + history
│       │   ├── operator/        # Aggregation stats + batch list
│       │   ├── admin/           # Users, verification, monitoring
│       │   ├── ai/              # Gemini Harvest Assistant
│       │   └── health/          # Health check
│       └── seed/                # Idempotent demo data
│
├── web/                         # Next.js 16 App Router client
│   └── src/
│       ├── app/                 # Public pages, auth, dashboards, payment
│       ├── components/          # UI by feature (auth, batches, dashboard…)
│       ├── data/                # 64-district list
│       ├── lib/                 # API client, auth, roles, site config
│       ├── messages/            # en.json + bn.json
│       └── types/               # Shared client types
│
└── README.md
```

---

## 🧪 Seeded demo data

Running `npm run seed` in `api/` creates or updates:

- **10 crops** across Fruit, Vegetable, Rice & Grain, Fish, Honey & Dairy and Spice.
- **4 demo accounts** — 1 admin, 2 verified operators, 1 buyer.
- **12 batches**:
  - 8 open (including 2 sold-out),
  - 1 dispatched,
  - 2 delivered,
  - 1 cancelled.
- **11 orders/payments** covering confirmed, dispatched, delivered, failed, cancelled and refund-pending states.
- **9 VALID payments** with realistic revenue for dashboards.

The seed is idempotent: it updates by natural keys and never drops unrelated data.

---

## ⚙️ Tech stack

### Frontend
- **Next.js 16** App Router, React 19, TypeScript
- **Tailwind CSS v4** with a custom organic design system
- **Motion** for entrance, scroll-reveal and hover animation
- **next-intl** for English/Bangla localization
- **next-themes** for light/dark mode
- **BetterAuth** client + MongoDB adapter
- **lucide-react**, **radix-ui**, **shadcn**, **class-variance-authority**
- `jsonwebtoken` / `jose` for application tokens

### Backend
- **Node.js + Express 5 + TypeScript**
- **MongoDB + Mongoose** with five core models and indexes
- **Zod** validation for request payloads and query strings
- **jsonwebtoken** for Bearer JWT verification
- **SSLCommerz** REST integration (sandbox/live switch)
- **Google Gemini** REST integration
- **dotenv**, **cors**

### Tooling
- ESLint + `eslint-config-next`
- TypeScript strict builds
- Vercel deployment for both apps

---

## 📦 npm packages used

### API dependencies
`cors`, `dotenv`, `express`, `jsonwebtoken`, `mongoose`, `zod`

### API dev dependencies
`typescript`, `@types/cors`, `@types/express`, `@types/jsonwebtoken`, `@types/node`

### Web dependencies
`next`, `react`, `react-dom`, `better-auth`, `mongodb`, `next-intl`, `next-themes`, `motion`, `lucide-react`, `radix-ui`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`, `jsonwebtoken`, `@types/jsonwebtoken`, `jose`

### Web dev dependencies
`typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`, `@types/node`, `@types/react`, `@types/react-dom`

---

## 🚀 Run locally

### Prerequisites
- Node.js 20+
- npm
- MongoDB (local or Atlas)
- SSLCommerz sandbox credentials
- Google Gemini API key
- Optional: Google OAuth client for social login

### 1. Start the API

```powershell
cd api
npm install
Copy-Item .env.example .env
# Fill in MongoDB, JWT, SSLCommerz and Gemini values
npm run seed
npm run dev
```

API: `http://localhost:5000` · Health: `http://localhost:5000/health`

### 2. Start the web app

```powershell
cd web
npm install
Copy-Item .env.example .env.local
# Fill in MongoDB, BetterAuth, JWT and Google OAuth values
# Set NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
```

Web: `http://localhost:3000`

> `JWT_SECRET` must be identical in `api/.env` and `web/.env.local`.
> Use a separate database name such as `krishihatt_test` for experiments.

---

## 🔐 Environment variables

### API (`api/.env`)

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | API port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `MONGODB_DB_NAME` | No | Database name (default `krishihatt`) |
| `CLIENT_ORIGIN` | Yes in production | Allowed CORS origin and payment redirect base |
| `JWT_SECRET` | Yes | Shared secret with the web app |
| `SSLCOMMERZ_STORE_ID` | Payments | SSLCommerz store ID |
| `SSLCOMMERZ_STORE_PASS` | Payments | SSLCommerz store password |
| `SSLCOMMERZ_STORE_IS_LIVE` | No | `true` only for live credentials |
| `GEMINI_API_KEY` | AI | Server-only Gemini key |
| `GEMINI_AI_MODEL` | No | Primary model (default `gemini-3.5-flash-lite`) |
| `GEMINI_AI_FALLBACK_MODEL` | No | Fallback model (default `gemini-3.6-flash`) |
| `SEED_*` | No | Override seeded account credentials |

### Web (`web/.env.local`)

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_API_URL` | Yes | Express API base URL |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical frontend URL |
| `MONGODB_URI` | Yes | MongoDB for BetterAuth |
| `MONGODB_DB_NAME` | No | Shared database name |
| `BETTER_AUTH_SECRET` | Yes | BetterAuth signing secret |
| `BETTER_AUTH_URL` | Recommended | Canonical auth URL |
| `BETTER_AUTH_TRUSTED_ORIGIN` | Production | Additional trusted origin |
| `JWT_SECRET` | Yes | Must match the API |
| `GOOGLE_CLIENT_ID` | Google login | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google login | OAuth client secret |

> Never commit real `.env` or `.env.local` files. Only placeholders belong in examples.

---

## 🔌 API overview

Base URL (local): `http://localhost:5000`. Protected routes expect `Authorization: Bearer <token>` from the web app’s `/api/auth/token`.

### Health and root

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/` | Public | API info |
| `GET` | `/health` | Public | Health check |

### Auth and roles

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/auth/me` | Any token | Current token context |
| `GET` | `/api/auth/user-only` | Buyer | Buyer role probe |
| `GET` | `/api/auth/operator-only` | Operator | Operator role probe |
| `GET` | `/api/auth/admin-only` | Admin | Admin role probe |

### Crops

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/crops` | Public | Active crops |
| `GET` | `/api/crops/all` | Admin | All crops, active and inactive |
| `POST` | `/api/crops` | Admin | Create crop |
| `PATCH` | `/api/crops/:id` | Admin | Update crop |
| `PATCH` | `/api/crops/:id/status` | Admin | Activate/deactivate |
| `DELETE` | `/api/crops/:id` | Admin | Delete; blocked if used by a batch |

### Harvest batches

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/batches` | Public | Open batches; query: `search`, `category`, `district`, `sort`, `page`, `limit`, `inStock=true` |
| `GET` | `/api/batches/:id` | Public | Batch detail for any status |
| `POST` | `/api/batches` | Verified operator | Create from an active crop |
| `PATCH` | `/api/batches/:id` | Verified operator (owner) | Update open batch with guards |
| `DELETE` | `/api/batches/:id` | Verified operator (owner) | Delete when no confirmed orders exist |
| `PATCH` | `/api/batches/:id/status` | Verified operator (owner) | Status transition + order cascade |
| `GET` | `/api/batches/:id/orders` | Verified operator (owner) | Buyer order list |

### Orders and payments

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Buyer | Validate, calculate total, create order, initialize SSLCommerz |
| `GET` | `/api/orders/my` | Buyer | Own orders |
| `GET` | `/api/payments/my` | Buyer | Own payment history |
| `POST` | `/api/payment/success` | Public callback | Validate payment, claim order, atomically decrement stock |
| `POST` | `/api/payment/fail` | Public callback | Mark unpaid order failed, save `FAILED` payment |
| `POST` | `/api/payment/cancel` | Public callback | Mark unpaid order failed, save `CANCELLED` payment |

### AI, users, operator and admin

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/ai/harvest-assistant` | Buyer | Grounded Gemini chat, body `{ message }` |
| `GET` | `/api/users/me` | Any token | Profile |
| `PATCH` | `/api/users/me` | Any token | Update editable profile fields |
| `GET` | `/api/operator/stats` | Operator | Aggregated batch/revenue stats |
| `GET` | `/api/operator/batches` | Operator | Own batches |
| `GET` | `/api/admin/users` | Admin | Users with optional role filter |
| `PATCH` | `/api/admin/users/:id/verify` | Admin | Verify/unverify an operator |
| `GET` | `/api/admin/batches` | Admin | All batches with optional status filter |
| `GET` | `/api/admin/payments` | Admin | Payments + total valid revenue |
| `GET` | `/api/admin/stats` | Admin | Aggregated platform analytics |

Responses follow `{ success: true, data: ... }`, `{ success: true, message: ... }` or `{ success: false, message: ... }`.

---

## ✅ Verification status

- `api`: **TypeScript build passes**.
- `web`: **ESLint passes** and **production build passes**.
- Live smoke checks: public routes return `200`; unknown routes return the custom `404`.
- Homepage excludes sold-out batches, and `GET /api/batches?inStock=true` filters them out server-side.
- `/sitemap.xml` lists only static public routes (no mock batch URLs).
- Logout returns to the homepage and shows a success toast.
- Live role-guard matrix verified in production, including forged JWT role claims being rejected by MongoDB-backed checks:
  - no token → `401`,
  - buyer → admin/operator routes `403`,
  - forged operator/admin claims → `403`,
  - operator → admin routes `403`,
  - admin → buyer/operator routes `403`.
- Seeded buyer, operator and admin accounts all sign in successfully in production.
- Google OAuth redirects to Google’s consent screen in production.
- Harvest Assistant returns a grounded live reply in production.
- SSLCommerz sandbox checkout smoke test is pending gateway availability: `sandbox.sslcommerz.com` and `securepay.sslcommerz.com` timed out during final verification, while order creation, callback validation, replay protection and atomic stock logic are covered by code and seed flows. Payload/callback success paths were not marked verified end-to-end.
- Next quality step: automated API/UI tests and CI checks.

---

## 🛣️ Roadmap

- ⭐ **Ratings & reviews** — verified buyers rate delivered orders; show average farm ratings on batch cards.
- 🤖 **Second AI feature** — AI batch-description writer or price suggestion for operators.
- 🧾 **Invoice PDF** — downloadable invoice for paid orders.
- 🧪 **Automated tests + CI** — API integration tests, payment callback tests and Playwright flows.
- 🖼️ **Direct image uploads** — ImgBB/Cloudinary upload instead of image URLs.
- 🔔 **Notifications** — email/SMS updates when an order is dispatched or a batch is cancelled.

---

## 👤 Author

Built and maintained by **[rezasdsju](https://github.com/rezasdsju)**.

If you are reviewing this project, the fastest path is the [live demo](https://krishihaat-web-rk.vercel.app/) with the demo accounts above — then explore the [API](./api) and [client](./web) source.
