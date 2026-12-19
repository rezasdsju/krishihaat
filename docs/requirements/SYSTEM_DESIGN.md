# KrishiHaat — System Architecture & Technical Design

## 1. Purpose and Scope

This document is a practical seven-day technical blueprint for KrishiHaat.

Sources of truth:

- Original project brief (13-page functional specification, supplied separately)
- [INITIAL_ANALYSIS.md](INITIAL_ANALYSIS.md)
- [REQUIREMENTS_REVIEW.md](REQUIREMENTS_REVIEW.md)

This document:

- Preserves the project brief's five-collection, payment, role, dashboard and challenge requirements.
- Does not approve unresolved requirements or add out-of-scope features.
- Separates explicit design decisions from recommendations and unresolved decisions.
- Does not initialize applications or generate application code.

## 2. Architecture Summary

```mermaid
flowchart LR
  Buyer["Buyer Browser"] --> Next["Next.js App Router<br/>Public and Dashboard UI"]
  Operator["Operator Browser"] --> Next
  Admin["Admin Browser"] --> Next

  Next -->|BetterAuth session| BA["BetterAuth<br/>MongoDB adapter"]
  Next -->|Bearer JWT API calls| Express["Express API<br/>Feature modules"]

  Express --> Mongo[("MongoDB")]
  Express --> SSL["SSLCommerz Sandbox"]
  Express --> Gemini["Google Gemini API"]

  SSL -->|Success/Fail/Cancel callback| Express
  Express -->|Redirect| Next
```

### Explicit architecture

- Frontend: Next.js App Router.
- Backend: Node.js and Express.
- Database: MongoDB through Mongoose.
- Authentication: BetterAuth with MongoDB adapter.
- Protected API authorization: JWT and role middlewares.
- Payment: SSLCommerz sandbox.
- AI: Google Gemini called only from Express.
- Deployment: separate client and server, with deployed URLs for callbacks and CORS.

### Practical split

- Next.js owns routes, layouts, forms, loading states and public/dashboard UI.
- BetterAuth owns account/login/session and the MongoDB user adapter.
- Express owns business rules, totals, role authorization, payments, aggregation and AI API calls.
- MongoDB owns persisted application state.

## 3. Frontend Folder Structure

Use the Next.js App Router. The structure should remain small and feature-oriented.

```text
client/
  app/
    layout.tsx
    page.tsx
    loading.tsx
    not-found.tsx
    about/
      page.tsx
    batches/
      page.tsx
      [id]/
        page.tsx
    login/
      page.tsx
    register/
      page.tsx
    payment/
      success/
        page.tsx
      fail/
        page.tsx
      cancel/
        page.tsx
    dashboard/
      layout.tsx
      profile/
        page.tsx
      user/
        page.tsx
        orders/
          page.tsx
        payments/
          page.tsx
      operator/
        page.tsx
        add-batch/
          page.tsx
        my-batches/
          page.tsx
          [id]/
            page.tsx
      admin/
        page.tsx
        crops/
          page.tsx
        users/
          page.tsx
        batches/
          page.tsx
        transactions/
          page.tsx
  components/
    layout/
    common/
    batches/
    forms/
    dashboards/
  lib/
    api.ts
    auth.ts
    format.ts
  providers/
  types/
  public/
```

### Layout responsibilities

- `(public)` behavior can be represented by root layout with Navbar and Footer.
- `dashboard/layout.tsx` owns sidebar, top bar and role navigation.
- Protected dashboard routing must enforce role in the UI and API.
- Public pages must work on reload.
- Dashboard private pages must remain logged in after reload.

### Shared UI conventions

- Use one batch card component for Home and `/batches`.
- Use one status-badge component with consistent role-independent colors.
- Use one dashboard loading skeleton pattern.
- Use toast feedback for register, login, logout, mutations, status changes and payment states.
- Do not use browser `alert()`.
- Use confirmation modals for delete and cancel operations.

### Role routing

- User: `/dashboard/user`
- Operator: `/dashboard/operator`
- Admin: `/dashboard/admin`
- Shared: `/dashboard/profile`
- Wrong-role route: redirect to own dashboard or show Forbidden.

## 4. Backend Folder Structure

Use a feature-based modular Express structure. The project brief requires route, controller, service and Mongoose model for each feature module.

```text
server/
  src/
    app.js
    server.js
    config/
      database.js
      better-auth.js
      env.js
    modules/
      user/
        user.model.js
        user.route.js
        user.controller.js
        user.service.js
      crop/
        crop.model.js
        crop.route.js
        crop.controller.js
        crop.service.js
      batch/
        batch.model.js
        batch.route.js
        batch.controller.js
        batch.service.js
      order/
        order.model.js
        order.route.js
        order.controller.js
        order.service.js
      payment/
        payment.model.js
        payment.route.js
        payment.controller.js
        payment.service.js
      ai/
        ai.route.js
        ai.controller.js
        ai.service.js
    middlewares/
      verifyToken.js
      verifyUser.js
      verifyOperator.js
      verifyAdmin.js
      errorHandler.js
    utils/
      jwt.js
      sslCommerz.js
      gemini.js
    seed/
      seed.js
```

### Module rules

- Routes define HTTP methods and middleware.
- Controllers validate transport input and invoke services.
- Services own business rules and database operations.
- Models define Mongoose fields and indexes.
- Shared middleware must not read identity from URL/body for authorization.

## 5. Data Model and Relationships

The five application collections are:

1. `users`
2. `crops`
3. `batches`
4. `orders`
5. `payments`

BetterAuth may also create session, account and verification collections. They are authentication collections and are not counted in the five application collections.

```mermaid
erDiagram
  USERS ||--o{ BATCHES : operatorEmail
  USERS ||--o{ ORDERS : buyerEmail
  CROPS ||--o{ BATCHES : cropId
  BATCHES ||--o{ ORDERS : batchId
  ORDERS ||--o{ PAYMENTS : orderId
```

### 5.1 Users

Key fields:

- `_id`, `name`, `email`, `image`
- `role`: `user | operator | admin`, default `user`
- `phone`, `district`, `address`
- `farmName`: operators only
- `isVerified`: operators only, default `false`
- `createdAt`

Index recommendations:

- Unique index on `email`
- Index on `role`
- Compound index on `{ role: 1, isVerified: 1 }`
- Index on `district`

Explicit rule: public registration may create only `user` or `operator`; server invalid-role input becomes `user`.

### 5.2 Crops

Key fields:

- `_id`, `name`, `category`, `image`, `season`, `description`, `isActive`, `createdAt`

Allowed categories:

- Fruit
- Vegetable
- Rice & Grain
- Fish
- Honey & Dairy
- Spice

Index recommendations:

- Unique index on `name`
- Compound index on `{ isActive: 1, category: 1 }`

Explicit rule: crop used by any batch cannot be deleted. Admin should deactivate it instead.

### 5.3 Batches

Key fields:

- `_id`, `cropId`, `cropName`, `category`
- `title`, `description`, `image`, `district`, `harvestDate`
- `totalKg`, `availableKg`
- `pricePerKg`, `minOrderKg`, `deliveryCharge`
- `status`: `open | dispatched | delivered | cancelled`
- `operatorName`, `operatorEmail`, `farmName`, `createdAt`

Index recommendations:

- Compound index on `{ status: 1, availableKg: 1, harvestDate: 1 }`
- Compound index on `{ operatorEmail: 1, status: 1 }`
- Index on `cropId`
- Compound index on `{ district: 1, status: 1 }`
- Compound index on `{ category: 1, status: 1 }`

Explicit batch rules:

- Active crop only.
- New batch status `open`.
- `availableKg` starts as `totalKg`.
- Open to dispatched/cancelled only.
- Dispatched to delivered only.
- Delivered/cancelled are final.
- Edit only while open.
- `totalKg` cannot be lower than kg already sold.
- Delete only with no confirmed orders.

### 5.4 Orders

Key fields:

- `_id`, `batchId`
- copied batch fields: `batchTitle`, `cropName`, `image`, `harvestDate`
- `operatorEmail`, `farmName`
- `buyerName`, `buyerEmail`, `buyerPhone`, `deliveryAddress`, `deliveryDistrict`
- `quantityKg`, `pricePerKg`, `deliveryCharge`, `totalAmount`
- `status`: `pending | confirmed | dispatched | delivered | failed | cancelled`
- `paymentStatus`: `unpaid | paid | refund_pending`
- `tranId`, `createdAt`

Index recommendations:

- Compound index on `{ buyerEmail: 1, createdAt: -1 }`
- Compound index on `{ batchId: 1, status: 1 }`
- Compound index on `{ operatorEmail: 1, batchId: 1 }`
- Unique index on `tranId`

Explicit server calculation:

`totalAmount = quantityKg × pricePerKg + deliveryCharge`

The client total is ignored.

### 5.5 Payments

Key fields:

- `_id`, `orderId`, `batchId`, `tranId`, `valId`
- `amount`, `currency`
- `status`: `VALID | FAILED | CANCELLED`
- `cardType`
- `buyerEmail`, `operatorEmail`, `cropName`, `createdAt`

Index recommendations:

- Unique compound index on `{ tranId: 1, valId: 1 }` for valid replay protection if implementation uses unique retry records.
- Index on `orderId`
- Compound index on `{ operatorEmail: 1, status: 1 }`
- Index on `buyerEmail`
- Index on `createdAt`

This replay index is a recommendation, not a project brief requirement.

## 6. Authentication and Authorization

### 6.1 BetterAuth responsibilities

Use BetterAuth for:

- MongoDB registration/login adapter
- Google login
- User and account persistence
- Session management
- Additional fields: role, phone, district, address, farmName, isVerified
- Production trusted origins

Recommended defaults:

- `role = "user"`
- `isVerified = false`
- Operator registration must include `farmName`

### 6.2 JWT responsibilities

The challenge requires a JWT and Bearer token for Express API authorization.

The exact integration between BetterAuth login and JWT issuance is unresolved. A simple design is:

1. User authenticates through BetterAuth.
2. The client obtains or receives a short-lived application JWT containing email and role.
3. Protected client API calls send `Authorization: Bearer <token>`.
4. `verifyToken` verifies the token and sets `req.user.email`.
5. `verifyUser`, `verifyOperator` or `verifyAdmin` loads the user by token email.

Recommended only: a custom Express JWT integration is not necessarily BetterAuth's native responsibility.

### 6.3 Middleware behavior

- Missing or invalid token: 401.
- Valid token with wrong role: 403.
- Operator batch create/update: role operator and `isVerified === true`.
- Crop/admin APIs: admin role.
- Buyer APIs: user role.
- Never trust email supplied in URL or body.

## 7. API Endpoint Structure

### Public/auth and profile

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/google` | Public |
| GET | `/api/auth/me` | Authenticated |
| PATCH | `/api/users/profile` | Authenticated |

Actual BetterAuth paths may differ; these names are a practical Express-side grouping.

### Crop module

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/crops` | Public or Admin as needed |
| POST | `/api/crops` | Admin |
| PATCH | `/api/crops/:id` | Admin |
| PATCH | `/api/crops/:id/status` | Admin |
| DELETE | `/api/crops/:id` | Admin |

### Batch module

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/batches` | Public |
| GET | `/api/batches/home` | Public |
| GET | `/api/batches/:id` | Public |
| POST | `/api/batches` | Verified Operator |
| PATCH | `/api/batches/:id` | Verified Operator owner |
| DELETE | `/api/batches/:id` | Verified Operator owner |
| PATCH | `/api/batches/:id/status` | Verified Operator owner |

Challenge search/filter/sort/pagination should be handled by `GET /api/batches` query parameters:

- `search`
- `category`
- `district`
- `sort=priceAsc|priceDesc|harvestSoon`
- `page`
- `limit`

The project brief requires 9 batches per page. The response should include `batches`, `total`, `page` and `totalPages`.

### Order module

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/orders` | User |
| GET | `/api/orders/me` | User |
| GET | `/api/orders/batch/:batchId` | Verified Operator owner |

The project brief permits `/api/payment/init` as an alternative. One protected order-init endpoint is enough for the scope.

### Payment module

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/payment/init` | User |
| POST | `/api/payment/success` | SSLCommerz callback |
| POST | `/api/payment/fail` | SSLCommerz callback |
| POST | `/api/payment/cancel` | SSLCommerz callback |
| GET | `/api/payments/me` | User |

Callback routes must use deployed server URLs.

### Dashboard/admin module

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/dashboard/user` | User |
| GET | `/api/dashboard/operator` | Operator |
| GET | `/api/dashboard/admin` | Admin |
| GET | `/api/admin/users` | Admin |
| PATCH | `/api/admin/users/:id/verify` | Admin |
| GET | `/api/admin/batches` | Admin |
| GET | `/api/admin/transactions` | Admin |

Dashboards for operator and admin must use MongoDB aggregation pipelines.

### AI module

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/ai/...` | Buyer or Operator according to selected feature |

The Gemini key remains server-only.

## 8. Main Business Workflows

### 8.1 Registration and Login

```mermaid
sequenceDiagram
  participant C as Client
  participant B as BetterAuth
  participant S as Express

  C->>B: Register or login
  B-->>C: Session/account
  C->>S: Request application JWT if implemented
  S-->>C: JWT
  C->>S: Protected APIs with Bearer JWT
```

Explicit behavior:

- Register as `user` or `operator`.
- Operator starts `isVerified=false`.
- Invalid public role becomes `user`.
- Google account becomes `user`.
- Login returns to an attempted protected route or role dashboard.

### 8.2 Operator Verification

1. New operator registers.
2. Admin views operator waiting status.
3. Admin verifies or un-verifies operator.
4. Verified operator is allowed to create or update batches.
5. Unverified operator sees warning banner and cannot create batch.

### 8.3 Batch Creation and Management

1. Verify operator is verified.
2. Load active crops.
3. Validate title, description, image, district, future harvest date and positive numbers.
4. Copy operator identity from session/token.
5. Save `status=open`, `availableKg=totalKg`.
6. Open batch supports edit and status changes.
7. Delete only if no confirmed orders.

### 8.4 Batch Discovery and Filtering

1. Frontend reads URL search parameters.
2. Frontend calls `GET /api/batches`.
3. Batch service builds a MongoDB query.
4. Apply open-batch filters.
5. Apply search, category, district and sort.
6. Apply page and limit 9.
7. Return batches and pagination totals.
8. Change of search/filter/sort resets to page 1.

### 8.5 Pre-Order Creation

```mermaid
sequenceDiagram
  participant U as User
  participant F as Next.js
  participant S as Express
  participant DB as MongoDB
  participant SSL as SSLCommerz

  U->>F: Submit quantity and delivery details
  F->>S: POST /api/orders
  S->>DB: Load open batch
  S->>S: Validate quantity and harvest date
  S->>S: Calculate totalAmount
  S->>DB: Create pending/unpaid order
  S->>SSL: Initialize payment
  SSL-->>S: GatewayPageURL
  S-->>F: GatewayPageURL
  F->>SSL: Redirect buyer
```

No stock is reserved or decreased at this stage according to the explicit project brief rules.

### 8.6 SSLCommerz Validation

1. Receive success callback with `val_id`, `tran_id` and amount fields.
2. Call SSLCommerz Validation API.
3. Verify returned status is VALID.
4. Verify amount matches server-calculated order amount.
5. Verify transaction ID matches order tranId.
6. Continue only if all checks pass.
7. Proceed to the atomic inventory update.

Fail/cancel callbacks create FAILED/CANCELLED payment records and mark order failed. PaymentStatus mapping remains unresolved.

### 8.7 Atomic Inventory Update

```mermaid
flowchart TD
  A["Success callback validated"] --> B["Find order and batch"]
  B --> C["Conditional findOneAndUpdate"]
  C --> D{"Batch open and stock >= quantity?"}
  D -->|Yes| E["Atomically decrease availableKg"]
  E --> F["Save VALID payment"]
  F --> G["Set order confirmed / paid"]
  G --> H["Redirect to success page"]
  D -->|No| I["Save VALID payment"]
  I --> J["Set order cancelled / refund_pending"]
  J --> K["Redirect to success page with sold-out/refund message"]
```

The database update must be conditional. It must not read stock in JavaScript and save a reduced value afterward.

### 8.8 Batch Delivery and Cancellation

```mermaid
stateDiagram-v2
  [*] --> open
  open --> dispatched: Operator marks dispatched
  open --> cancelled: Operator cancels failed batch
  dispatched --> delivered: Operator marks delivered
  delivered --> [*]
  cancelled --> [*]

  open --> open: Edit allowed
```

Dispatch:

- Batch becomes dispatched.
- Confirmed orders become dispatched.

Delivery:

- Batch becomes delivered.
- Dispatched orders become delivered.

Cancellation:

- Batch becomes cancelled.
- Confirmed paid orders become cancelled/refund_pending.
- No external refund completion state is specified.

### 8.9 Gemini AI Integration

1. Client sends a prompt to Express.
2. Express authenticates the request where role-specific.
3. Express loads limited open-batch/crop context if useful.
4. Express adds a KrishiHaat system instruction.
5. Express calls Gemini.
6. Express returns model text or a friendly error.
7. Client displays loading and error states.

The Gemini API key never reaches the frontend.

## 9. Environment Variables and Integrations

### Frontend environment

- Public BetterAuth/client configuration
- Server API base URL
- Public application URL
- Shared MongoDB database name (`MONGODB_DB_NAME`)

Keep frontend keys in `.env.local`.

### Backend environment

- MongoDB connection string
- Shared MongoDB database name (`MONGODB_DB_NAME`)
- BetterAuth secret and MongoDB configuration
- JWT secret
- JWT expiry configuration
- SSLCommerz store ID
- SSLCommerz store password
- SSLCommerz sandbox endpoint
- Deployed success URL
- Deployed fail URL
- Deployed cancel URL
- Gemini API key
- Production frontend URL
- Server allowed CORS origin

Keep backend secrets in `.env`.

The Gemini key must remain server-only.

### External integrations

- BetterAuth
- MongoDB and Mongoose
- SSLCommerz sandbox
- Google Gemini
- Google login
- Image host such as ImgBB
- Chart library such as Recharts
- Motion/Framer Motion
- Toast library

No extra enterprise integrations are required.

## 10. Seven-Day Implementation Sequence

### Day 1 — Foundation

Dependencies:

- Read the project brief and approved requirements.
- Confirm environment variables and hosted domains.

Deliverables:

- Separate client/server project setup
- MongoDB connection
- Base public/dashboard layouts
- Feature-module folders
- Five Mongoose models
- Seed scripts

### Day 2 — Authentication and Users

Dependencies:

- MongoDB
- Base project structure

Deliverables:

- BetterAuth setup and additional fields
- Register/login/Google login
- JWT decision and middleware implementation
- Role/user/phone/district/farm profile fields
- Protected dashboard shell

### Day 3 — Crops and Batches

Dependencies:

- Authentication
- Role middleware
- Crop model

Deliverables:

- Admin crop CRUD
- Operator verification flow
- Add/edit/delete batch operations
- Batch status transitions
- Public batch list and details

### Day 4 — Discovery, Dashboard and Orders

Dependencies:

- Batch APIs
- User/operator/admin models

Deliverables:

- Server search/filter/sort
- Server pagination at 9/page
- Order form and server-side total calculation
- User/operator/admin overview pages
- Basic MongoDB aggregations

### Day 5 — SSLCommerz Payment

Dependencies:

- Order model
- Batch inventory fields
- Deployed server URLs

Deliverables:

- Protected payment initialization
- Gateway redirection
- Success/fail/cancel callbacks
- Validation API and amount/tran_id checks
- Atomic stock update
- Payment records
- Success/fail/cancel pages

### Day 6 — AI and UI Completion

Dependencies:

- Express feature module structure
- Batch/crop data

Deliverables:

- One required Gemini feature
- Loading/error handling
- Navbar/footer/profile
- Loading states and 404
- Toasts and confirmation modals
- Responsive dashboard and public UI

### Day 7 — Seed, Test, Deployment and Submission

Deliverables:

- 8+ crops
- 2 verified operators
- 10+ batches
- Sold-out, dispatched and delivered states
- Paid orders
- Admin/operator/user test accounts
- Live server and client deployment
- Production CORS and callback URLs
- README and repository links
- Main challenge verification

## 11. Architecture Decisions

1. Use two applications: Next.js client and Express/MongoDB server.
2. Use BetterAuth for account/session and MongoDB user storage.
3. Use an Express JWT middleware layer for the project brief's role-based API challenge.
4. Use one order document per pre-order and payment records for gateway attempts.
5. Do not reserve stock during pending payment because the project brief specifies stock decreases after validated payment.
6. Use a conditional atomic MongoDB update for stock.
7. Use 9 records per server-paginated batch page.
8. Use server-side batch query construction for discovery.
9. Use MongoDB aggregations for operator/admin overview numbers.
10. Use one useful Gemini feature to preserve scope.
11. Do not implement optional invoice, ratings, translation or theme features unless time permits after mandatory requirements.

## 12. Unresolved Decisions

These decisions are not approved requirements:

- Exact BetterAuth-to-JWT issuance mechanism
- JWT expiry and refresh behavior
- Fail/cancel callback paymentStatus mapping
- Retry tranId reuse
- Replayed callback handling and record uniqueness
- Refund completion process after refund_pending
- Pending/failed order behavior during batch cancellation
- HarvestDate timezone and cut-off
- Canonical 64-district data
- Exact batch edit fields beyond totalKg
- Admin user fields beyond verification

## 13. Potential Implementation Risks

1. **Payment race conditions:** concurrent success callbacks can oversell unless the conditional update is correctly ordered.
2. **Callback replay:** duplicate callbacks can confirm or stock-update twice if no guard is present.
3. **BetterAuth/JWT mismatch:** a session-only implementation may not satisfy explicit bearer-JWT API challenge requirements.
4. **Deployment routing:** Next.js private-route reload and Express CORS paths can break if origins and rewrites are inconsistent.
5. **SSLCommerz callback URLs:** localhost or wrong callback routes cause a failed live flow.
6. **Status mapping:** fail/cancel and cancellation/refund states can become inconsistent without one documented transition table.
7. **Aggregation correctness:** operator totals must exclude failed/cancelled/relevant non-paid records consistently.
8. **Seed quality:** insufficient status variety makes dashboard and requirements verification impossible.
9. **Scope growth:** adding several optional features before mandatory flows reduces seven-day reliability.

## 14. Seven-Day Development Sequence Summary

1. Foundation and seed data
2. Authentication and role structure
3. Crops and batches
4. Discovery, dashboards and orders
5. SSLCommerz and atomic inventory
6. Gemini and UI completion
7. Deployment, test accounts and submission
