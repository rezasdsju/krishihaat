# KrishiHaat Web

The Next.js frontend for the KrishiHaat farm-to-home harvest pre-order platform.

## Implemented

- Responsive home, about, batch listing and batch detail pages
- Buyer and operator registration preview forms
- Login preview form
- English and Bengali localization
- Light and dark themes
- Search, category, district and sorting controls
- Pagination
- Quantity and stock calculations
- Local mock AI harvest guide
- SEO metadata and structured data

## Development

```powershell
npm install
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://localhost:5000"
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_API_URL` | No | Express API base URL |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL |

Without `NEXT_PUBLIC_API_URL`, the AI guide uses local demonstration responses.

## Scripts

```powershell
npm run dev
npm run build
npm run start
npm run lint
```

## Current limitations

Batch data is stored in `src/data/mockBatches.ts`. Authentication, dashboards, SSLCommerz payment and database-backed batch operations are not implemented yet.

See the project-level [README](../README.md) and the [system design](../docs/requirements/SYSTEM_DESIGN.md) for the full implementation plan.
