# 🌾 KrishiHaat Web

### Next.js 16 App Router client for the KrishiHaat harvest pre-order platform

The user-facing side of [KrishiHaat](../README.md): a bilingual, theme-aware web app where buyers pre-order upcoming harvests from verified farmers, operators manage batches, and admins run the marketplace.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-krishihaat--web--rk.vercel.app-2ea44f?style=for-the-badge&logo=vercel&logoColor=white)](https://krishihaat-web-rk.vercel.app/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![BetterAuth](https://img.shields.io/badge/Auth-BetterAuth-6C47FF?style=for-the-badge)](https://www.better-auth.com/)
[![next-intl](https://img.shields.io/badge/i18n-next--intl-000000?style=for-the-badge)](https://next-intl.dev/)

**Quick links:** [Live demo](https://krishihaat-web-rk.vercel.app/) · [Root README](../README.md) · [Express API](../api) · [API health](https://krishihaat-server-rk.vercel.app/health)

---

## ✨ What this app does

### Public experience
- **Home page** — animated harvest hero, how pre-ordering works, farmer community highlights and the latest open, in-stock batches (sold-out listings excluded via `GET /api/batches?inStock=true`).
- **Marketplace (`/batches`)** — server-side search, category and 64-district filters, three sort modes and pagination, all synced to the URL so results survive reload and back/forward.
- **Batch detail (`/batches/:id`)** — stock progress, harvest date, farm and operator summary, delivery charge, plus a pre-order form with live price calculation and disabled states for sold-out/closed listings.
- **AI Harvest Assistant (`/ai`)** — buyer-only chat grounded in the live open-batch list through the Express API; handles loading, guest, expired-session, rate-limit and upstream-error states.
- **About (`/about`)** — the farm-to-home story and platform values.
- **Authentication (`/login`, `/register`)** — email/password plus Google sign-in, buyer/operator registration, role-aware redirects and password visibility controls.

### Buyer dashboard (`/dashboard/user`)
- Overview with total orders, active orders, kg purchased and total spent.
- Order history with status filters.
- Payment history with gateway transaction IDs and statuses.
- Payment result pages (`/payment/success`, `/payment/fail`, `/payment/cancel`) with friendly messages and refund-pending handling.

### Operator dashboard (`/dashboard/operator`)
- Overview with aggregation-powered stats: batches, open batches, kg sold and valid revenue.
- Add Batch (`/add-batch`) from active crops, guarded by a verification banner until an admin verifies the account.
- My Batches with status filters and edit/delete/status controls.
- Batch detail with open → dispatched → delivered, cancel and buyer-order visibility.

### Admin dashboard (`/dashboard/admin`)
- Overview with aggregation-powered platform analytics and a revenue-by-category chart.
- Users directory with role filter and operator verify/unverify actions.
- Crops management with create, edit, activate/deactivate and delete guard feedback.
- Batches monitoring with status filters.
- Transactions ledger with status filters and total valid revenue.

### Shared dashboard shell
- Collapsible sidebar, mobile drawer, top bar, role badge, theme toggle and home link.
- Session-aware route guard: logged-out users redirect to `/login?next=...`; wrong-role users are redirected to their own dashboard home.
- Logout from either sidebar signs out, returns to the homepage and shows a confirmation toast that survives navigation.
- Profile page for editing name, photo URL, phone, district and address.

---

## 🔐 Authentication flow

```text
Browser ──▶ BetterAuth (Next.js route handlers) ──▶ MongoDB (shared "user" collection)
                    │
                    └─▶ /api/auth/token issues a 7-day JWT (issuer: krishihaat, audience: krishihaat-api)
                                │
                                ▼
                        Express API verifies Bearer token
```

- **BetterAuth** handles sessions, email/password hashing and Google OAuth through the MongoDB adapter.
- **Registration** goes through `/api/auth/register`, where Zod validates names, email, password strength, Bangladesh phone format, district and the operator `farmName` requirement before forwarding to BetterAuth.
- **Role normalization** happens in a database hook: only `user` or `operator` roles can be created, and `isVerified` is always forced to `false` on sign-up.
- **Profile fields** (`role`, `phone`, `district`, `address`, `farmName`, `isVerified`) are declared as additional user fields and shared with the API through MongoDB.
- **Token bridge** — `/api/auth/token` reads the BetterAuth session server-side and signs the application JWT with `JWT_SECRET`; `fetchApiToken()` in `src/lib/api-auth.ts` attaches it to protected Express calls.
- **Preferences** — locale switching uses a server action (`setLocale`) writing a `locale` cookie; theme switching uses `next-themes`.

> `JWT_SECRET` must be identical in `web/.env.local` and `api/.env`. The Express API also needs `CLIENT_ORIGIN` set to this app's origin.

---

## 🗺️ Route map

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Home page and latest open batches |
| `/about` | Public | Platform story |
| `/batches` | Public | Searchable, filterable marketplace |
| `/batches/:id` | Public | Batch detail and pre-order form |
| `/ai` | Buyer | Harvest Assistant chat |
| `/login`, `/register` | Public | Authentication |
| `/dashboard/user` | Buyer | Overview, orders, payments |
| `/dashboard/operator` | Operator | Overview, add batch, my batches |
| `/dashboard/admin` | Admin | Overview, users, crops, batches, transactions |
| `/dashboard/profile` | Any signed-in role | Editable profile |
| `/payment/success` | Public result | Payment success / refund-pending result |
| `/payment/fail`, `/payment/cancel` | Public result | Failure and cancellation result |

Next.js route handlers:

| Route | Purpose |
|---|---|
| `/api/auth/[...all]` | BetterAuth session, login, registration and OAuth handlers |
| `/api/auth/register` | Zod-validated registration endpoint for buyers and operators |
| `/api/auth/token` | Issues the 7-day Express API JWT for the current session |

---

## 🎨 Design, localization and UX

- **Design system** — warm field tones, lime accents, custom typography (Geist + Noto Serif Bengali) and a reusable card/button language built with Tailwind CSS v4.
- **Bilingual** — complete English (`messages/en.json`) and Bangla (`messages/bn.json`) copy with matching key parity (630+ strings).
- **Themes** — light and dark mode with persistence and system preference support.
- **Motion** — entrance, scroll-reveal and hover animations with `prefers-reduced-motion` respect.
- **States** — custom loading skeletons, error boundary, farm-themed 404, empty states and styled toast feedback.
- **Accessibility** — skip link, semantic landmarks, ARIA labels, focus-visible styles and keyboard-friendly navigation.
- **SEO** — metadata, Open Graph/Twitter cards, `robots.ts`, `manifest.ts`, `sitemap.ts` (static public routes) and structured data.

---

## 📁 Project structure

```text
web/
├── messages/                  # en.json + bn.json translations
├── public/                    # Static assets and favicon
└── src/
    ├── app/
    │   ├── (auth)/            # Login and registration pages
    │   ├── about/             # About page
    │   ├── actions/           # Server actions (locale cookie)
    │   ├── ai/                # Harvest Assistant page
    │   ├── api/auth/          # BetterAuth handler + registration + token bridge
    │   ├── batches/           # Marketplace and batch detail pages
    │   ├── dashboard/         # Buyer, operator, admin and profile routes
    │   ├── payment/           # Success, fail and cancel result pages
    │   ├── layout.tsx         # Metadata, fonts, providers, navbar and footer
    │   ├── error.tsx          # Error boundary
    │   ├── not-found.tsx      # Custom 404
    │   ├── robots.ts          # Robots rules
    │   ├── sitemap.ts         # Sitemap
    │   └── manifest.ts        # PWA manifest
    ├── components/            # Feature UI (auth, batches, dashboard, homepage, ai, payment…)
    ├── data/                  # 64-district dataset
    ├── i18n/                  # next-intl request configuration
    ├── lib/                   # API client, auth, roles, site config, batch helpers
    └── types/                 # Shared TypeScript types
```

---

## 🚀 Run locally

### Prerequisites
- Node.js 20+
- npm
- A running KrishiHaat API on `http://localhost:5000` (see the [root README](../README.md))
- MongoDB connection string for BetterAuth (shared with the API)
- Optional: Google OAuth client for social login

### Steps

```powershell
cd web
npm install
Copy-Item .env.example .env.local
# Fill in the values in .env.local, then:
npm run dev
```

Open **http://localhost:3000**.

### Scripts

| Script | Command | Purpose |
|---|---|---|
| Dev server | `npm run dev` | Start Next.js in development |
| Production build | `npm run build` | Compile the production bundle |
| Production server | `npm run start` | Serve the production build |
| Lint | `npm run lint` | Run ESLint with `eslint-config-next` |

---

## ⚙️ Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_API_URL` | Yes | Express API base URL (defaults to `http://localhost:5000`) |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical public URL used by metadata, robots and sitemap |
| `MONGODB_URI` | Yes | MongoDB connection string for BetterAuth |
| `MONGODB_DB_NAME` | No | Database name (default `krishihatt`; must match the API) |
| `BETTER_AUTH_SECRET` | Yes | BetterAuth signing secret |
| `BETTER_AUTH_URL` | Production | Canonical auth base URL |
| `BETTER_AUTH_TRUSTED_ORIGIN` | Production | Additional trusted origin for BetterAuth |
| `JWT_SECRET` | Yes | Must match the API's `JWT_SECRET` |
| `GOOGLE_CLIENT_ID` | Google login | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google login | Google OAuth client secret |

> Never commit `.env.local` or real secrets. Only placeholders belong in `.env.example`.

---

## 🛠️ Tech stack and packages

- **Framework** — Next.js 16 (App Router, React Compiler, Turbopack), React 19, TypeScript 5
- **Styling** — Tailwind CSS v4, `tw-animate-css`, `class-variance-authority`, `radix-ui`, `shadcn`
- **Icons and motion** — `lucide-react`, `motion`
- **Auth and data** — `better-auth`, `mongodb`, `jsonwebtoken`, `jose`
- **Localization and theming** — `next-intl`, `next-themes`
- **Tooling** — ESLint 10, `eslint-config-next`, `babel-plugin-react-compiler`

### Dependency summary

- **Dependencies** — `next`, `react`, `react-dom`, `better-auth`, `mongodb`, `next-intl`, `next-themes`, `motion`, `lucide-react`, `radix-ui`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css`, `jsonwebtoken`, `@types/jsonwebtoken`, `jose`
- **Dev dependencies** — `typescript`, `tailwindcss`, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`, `@types/node`, `@types/react`, `@types/react-dom`

---

## ☁️ Deployment (Vercel)

1. Import the repository and set the project root to `web/`.
2. Add all environment variables above, using the production web URL for `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL`.
3. Set `NEXT_PUBLIC_API_URL` to the deployed Express API URL.
4. On the API deployment, set `CLIENT_ORIGIN` to this app's production origin and use the same `MONGODB_URI`, `MONGODB_DB_NAME` and `JWT_SECRET`.
5. Add the production domain to your Google OAuth authorized origins when enabling social login.

---

## ✅ Verification

- `npm run lint` — passes.
- `npm run build` — production build passes.
- Local verification covers the in-stock homepage query, static `/sitemap.xml`, logout redirect and flash toast, and role-guarded dashboard access.
- Live smoke checks cover public pages, auth redirects, protected dashboards, payment result pages and the grounded AI chat.

---

## 👤 Author

Built and maintained by **[rezasdsju](https://github.com/rezasdsju)**.

For demo accounts, feature highlights, API reference and architecture, see the [project README](../README.md).
