# KrishiHaat

Farm-to-Home Harvest Pre-Order Platform.

## Live

- Frontend: https://krishihaat-web-rk.vercel.app/
- API health check: https://krishihaat-server-rk.vercel.app/health

## Stack

- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Node.js, Express, TypeScript, Mongoose
- Database: MongoDB

## Run locally

Start the API:

```powershell
cd api
Copy-Item .env.example .env
# Set MONGODB_URI in api/.env
npm install
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd web
npm install
Set-Content .env.local "NEXT_PUBLIC_API_URL=http://localhost:5000"
npm run dev
```

The current project contains the application foundation and API health check. Feature development is not yet complete.
