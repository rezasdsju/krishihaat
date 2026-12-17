# KrishiHaat

KrishiHaat is a farm-to-home harvest pre-order platform for connecting verified Bangladeshi farmer groups with city buyers. Buyers can discover upcoming harvest batches and operators can sell directly to customers without unnecessary middlemen.

## Live deployment

- Frontend: https://krishihaat-web-rk.vercel.app/
- API health check: https://krishihaat-server-rk.vercel.app/health

## Current progress

### Implemented

- Responsive Next.js frontend with light and dark themes
- English and Bengali interface using `next-intl`
- BetterAuth credential sign-up and sign-in with MongoDB
- Google OAuth sign-in/sign-up
- Buyer/operator roles, operator verification fields and phone/district registration data
- BetterAuth session UI with sign-out and application JWT issuance
- Express Bearer-token verification with buyer/operator/admin role middleware
- Home page with platform, community and pre-order workflow sections
- Harvest batch listing with search, district/category filters and sorting
- Paginated batch results
- Batch detail pages with localized crop, farm and operator information
- Minimum quantity and available-stock validation in the detail UI
- Buyer and operator registration preview forms
- Login preview and account-state feedback
- Local AI harvest-guide fallback with batch-based answers
- SEO metadata, Open Graph metadata and structured data
- Express API foundation with CORS, JSON handling and health endpoint
- Optional MongoDB connection during API startup
- Central API not-found and error handlers

### Mock or preview only

- Batch data currently comes from `web/src/data/mockBatches.ts`
- Password recovery is not implemented yet
- The AI endpoint is not implemented; the frontend uses a local fallback and falls back if the API request fails
- SSLCommerz checkout is represented in the UI but is not connected
- Buyer, operator and admin dashboards are not implemented
- Crops, batches, orders and payments are not yet persisted through the API

## Tech stack

### Frontend

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui patterns
- `next-intl`
- `next-themes`
- Motion

### Backend

- Node.js
- Express
- TypeScript
- Mongoose
- MongoDB

## Project structure

```text
api/
  src/
    app.ts
    server.ts
    config/
    middlewares/
    modules/
web/
  src/
    app/
    components/
    data/
    i18n/
    lib/
    types/
docs/
  requirements/
```

## Run locally

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB URI for database-connected API development

### 1. Start the API

```powershell
cd api
npm install
Set-Content .env "PORT=5000`nMONGODB_URI=<your-mongodb-uri>`nMONGODB_DB_NAME=krishihatt`nCLIENT_ORIGIN=http://localhost:3000"
npm run dev
```

The API will be available at `http://localhost:5000`.

API environment variables:

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `PORT` | No | `5000` | API port |
| `MONGODB_URI` | No | Not set | MongoDB connection string |
| `MONGODB_DB_NAME` | No | `krishihatt` | MongoDB database shared by the API and BetterAuth |
| `CLIENT_ORIGIN` | No | `http://localhost:3000` | Allowed frontend CORS origin |
| `JWT_SECRET` | Yes | Not set | Shared secret for Express Bearer JWT verification |

The API currently starts even when `MONGODB_URI` is not set, but database-backed features require a valid connection.

### 2. Start the frontend

Open a second terminal:

```powershell
cd web
npm install
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://localhost:5000"
npm run dev
```

The frontend will be available at `http://localhost:3000`.

Frontend environment variables:

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `NEXT_PUBLIC_API_URL` | No | Not set | Express API base URL |
| `NEXT_PUBLIC_SITE_URL` | No | `https://krishihaat.vercel.app` | Canonical and social site URL |
| `MONGODB_URI` | Yes | Not set | MongoDB database used by BetterAuth |
| `MONGODB_DB_NAME` | No | `krishihatt` | MongoDB database shared by BetterAuth and the API |
| `BETTER_AUTH_SECRET` | Yes | Not set | BetterAuth session signing secret |
| `BETTER_AUTH_URL` | No | Not set | BetterAuth canonical local/production URL |
| `JWT_SECRET` | Yes | Not set | Shared secret used to issue application JWTs |
| `GOOGLE_CLIENT_ID` | Yes for Google OAuth | Not set | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Yes for Google OAuth | Not set | Google OAuth client secret |

When `NEXT_PUBLIC_API_URL` is not set, the AI guide uses the local demonstration answers.

## Available scripts

### API

```powershell
cd api
npm run dev
npm run build
npm start
```

### Frontend

```powershell
cd web
npm run dev
npm run build
npm run lint
npm start
```

## Build and verify

Build the API:

```powershell
cd api
npm run build
```

Build and lint the frontend:

```powershell
cd web
npm run lint
npm run build
```

No automated test suite is configured yet.

## Next implementation priorities

1. Connect BetterAuth or the selected authentication provider
2. Add user roles and protected buyer/operator/admin routes
3. Build crop, batch, order and payment APIs
4. Replace mock batch data with MongoDB-backed data
5. Implement SSLCommerz initialization, callbacks and validation
6. Protect inventory with atomic updates and prevent overselling
7. Add buyer, operator and admin dashboards
8. Connect Gemini or remove the preview AI fallback
9. Add unit, integration and end-to-end tests
10. Add CI checks and deployment documentation

## Project documentation

- [Requirements analysis](docs/requirements/INITIAL_ANALYSIS.md)
- [Requirements review](docs/requirements/REQUIREMENTS_REVIEW.md)
- [System architecture and technical design](docs/requirements/SYSTEM_DESIGN.md)
