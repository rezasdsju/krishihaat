# KrishiHaat Assignment 10 — Requirements Analysis

Source: [assignment-10-requirements.pdf](C:\projects\krishihaat\assignment\assignment-10-requirements.pdf)  
Document length: 13 pages.

## 1. Project Overview and Business Objectives

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| OBJ-01 | Build a full-stack, role-based pre-order platform called KrishiHaat. | Users can reserve an upcoming harvest before it is picked. | p. 1 — Project Overview | Explicit |
| OBJ-02 | Connect verified farmer groups directly with city buyers. | Remove or reduce intermediaries between farmers and consumers. | p. 1 — What is the Project | Explicit |
| OBJ-03 | Support verified operator accounts that sell individual harvest batches. | Each seller creates a listing for a specific crop and harvest. | p. 1 | Explicit |
| OBJ-04 | Reduce middlemen, unfair farmer prices and buyer traceability problems. | The project aims to provide a direct, traceable farm-to-city sales route. | p. 1 — Why We Should Develop | Explicit |
| OBJ-05 | Let farmers know demand and receive payment before harvest. | Pre-ordering gives farmers advance confirmation of demand and income. | p. 1 | Explicit |
| OBJ-06 | Let buyers receive fresh produce at a fair price. | Pre-orders should improve freshness and source transparency for buyers. | p. 1 | Explicit |
| OBJ-07 | Let buyers pay for pre-orders using SSLCommerz. | The platform must process online payments. | pp. 1, 10 | Explicit |
| OBJ-08 | Let administrators manage crops, verification and platform activity. | Admin acts as the platform’s operational controller. | pp. 1–3 | Explicit |
| OBJ-09 | Use MongoDB aggregation to provide operator and administrator statistics. | Dashboards must calculate totals from database data. | pp. 1, 8–9 | Explicit |
| OBJ-10 | Provide a useful AI feature using Google Gemini. | AI must help a buyer or operator within the application. | pp. 1, 10 | Explicit |
| OBJ-11 | Produce a recruiter-ready, live, deployable project. | The result must demonstrate professional UI and deployment quality. | pp. 2, 11 | Explicit |

---

## 2. Problem Statement and Target Users

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| PROB-01 | Agricultural produce passes through 3–4 middlemen before city buyers receive it. | The supply chain is unnecessarily layered. | p. 1 | Explicit |
| PROB-02 | Farmers receive low prices because intermediaries capture value. | A direct sales mechanism should improve farmer earnings. | p. 1 | Explicit |
| PROB-03 | Buyers pay more and cannot reliably trace the source. | Buyers need source and product traceability. | p. 1 | Explicit |
| PROB-04 | Demand is uncertain before harvest. | Operators need earlier confirmation of likely sales. | p. 1 | Explicit |
| USER-01 | Primary buyer: city customer purchasing agricultural products. | The buyer searches for batches, pre-orders and pays. | pp. 2, 6 | Explicit |
| USER-02 | Primary operator: farmer group, cooperative or agro-entrepreneur. | The operator creates and fulfils harvest batches. | pp. 1–2 | Explicit |
| USER-03 | Platform operator: administrator. | The admin controls master data, users, verification and oversight. | p. 2 | Explicit |
| USER-04 | Buyers may use the public catalog before creating an account. | Product browsing is public; ordering requires login. | p. 7 | Explicit |

---

## 3. User Roles and Responsibilities

| ID | Role / responsibility | Simple explanation | Source | Status |
|---|---|---|---|---|
| ROLE-01 | Buyer — Browse batches | View open batches and batch details. | p. 2 | Explicit |
| ROLE-02 | Buyer — Place pre-orders | Reserve kg for an open batch. | p. 2 | Explicit |
| ROLE-03 | Buyer — Pay using SSLCommerz | Pay the server-calculated order total. | p. 2 | Explicit |
| ROLE-04 | Buyer — Track orders and payments | View order status and payment history. | p. 2 | Explicit |
| ROLE-05 | Buyer — Use AI | Use one or more in-app AI features. | p. 2 | Explicit |
| ROLE-06 | Operator — Register for verification | New operators are not trusted until verified. | p. 2 | Explicit |
| ROLE-07 | Operator — Create and manage batches | Create listings and operate their lifecycle. | p. 2 | Explicit |
| ROLE-08 | Operator — View buyer list | See buyers for each batch. | p. 2 | Explicit |
| ROLE-09 | Operator — Update batch status | Move a batch between open, dispatched and delivered. | p. 2 | Explicit |
| ROLE-10 | Operator — Cancel failed batches | Cancel only permitted batch states and trigger refund handling. | p. 2 | Explicit |
| ROLE-11 | Admin — CRUD crops | Add, edit, activate, deactivate or remove crops under rules. | p. 2 | Explicit |
| ROLE-12 | Admin — Verify operators | Approve or revoke operator verification. | p. 2 | Explicit |
| ROLE-13 | Admin — Manage users | View and classify users and operators. | p. 2 | Explicit |
| ROLE-14 | Admin — Monitor batches and transactions | View platform-wide operational records. | p. 2 | Explicit |
| ROLE-15 | Admin — View platform analytics | Review aggregated platform performance. | p. 2 | Explicit |

---

## 4. Functional Requirements

### 4.1 Authentication and Profile

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-001 | Set up BetterAuth with MongoDB adapter. | Authentication must use BetterAuth and MongoDB. | p. 7 | Explicit |
| FR-002 | Store role, phone, district, address, farmName and isVerified as additional auth fields. | The authentication account also contains application profile data. | p. 7 | Explicit |
| FR-003 | Role defaults to `user`. | Unspecified or invalid roles must become a normal buyer role. | p. 7 | Explicit |
| FR-004 | isVerified defaults to false. | Every new operator starts unverified. | p. 7 | Explicit |
| FR-005 | Registration collects name, email, password and phone. | These are required basic buyer/operator fields. | p. 7 | Explicit |
| FR-006 | District is selected from a dropdown of 64 Bangladesh districts. | District must be one of the national districts. | p. 7 | Explicit |
| FR-007 | Account type can be User or Operator. | Admin registration must not be exposed. | p. 7 | Explicit |
| FR-008 | Operator registration requires Farm/Group Name. | Farm identity is mandatory for operators. | p. 7 | Explicit |
| FR-009 | Server rejects invalid account-role submissions. | If role is not `user` or `operator`, the server saves `user`. | p. 7 | Explicit |
| FR-010 | Password has a minimum of six characters, one uppercase and one lowercase letter. | Password validation applies during registration. | p. 7 | Explicit |
| FR-011 | Show field and toast errors for registration failures. | Validation and existing-email errors must be visible. | p. 7 | Explicit |
| FR-012 | Successful registration opens the correct dashboard. | New users are redirected after registration. | p. 7 | Explicit |
| FR-013 | Login uses email and password. | Standard credential login is required. | p. 7 | Explicit |
| FR-014 | Google login uses BetterAuth. | Google OAuth is supported. | p. 7 | Explicit |
| FR-015 | Google accounts receive the user role by default. | Google cannot create operator/admin accounts automatically. | p. 7 | Explicit |
| FR-016 | Login returns to the originally requested protected page, if any. | The user should continue where login interrupted them. | p. 7 | Explicit |
| FR-017 | Show an error toast for invalid credentials. | Login failures should be clear. | p. 7 | Explicit |
| FR-018 | Unverified operators see a verification warning banner. | Operators should know they cannot create batches yet. | p. 7 | Explicit |
| FR-019 | Add Batch is blocked until operator verification. | Unverified operators cannot access batch creation. | p. 7 | Explicit |
| FR-020 | All logged-in users can update name, photo, phone, district and address. | Profile fields can be edited after login. | p. 10 | Explicit |
| FR-021 | Operators can additionally update their farm name. | Farm identity is editable for operators. | p. 10 | Explicit |
| FR-022 | Email and role are read-only in profile. | Users cannot change their authenticated identity or privileges. | p. 10 | Explicit |
| FR-023 | Saving profile updates navbar and top-bar name/photo without logout. | Session UI must reflect profile changes immediately. | p. 10 | Explicit |

### 4.2 Navigation and Pages

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-024 | Public navbar contains brand, Home, Batches, optional AI page and About. | These are main public navigation destinations. | p. 6 | Explicit |
| FR-025 | Logged-out navbar contains Login and Register. | Anonymous users can reach authentication pages. | p. 6 | Explicit |
| FR-026 | Logged-in navbar contains profile image and role-aware dropdown. | The account menu includes name, role, dashboard and logout. | p. 6 | Explicit |
| FR-027 | Navbar is sticky, responsive and highlights the active route. | Navigation remains visible and clearly identifies the current section. | p. 6 | Explicit |
| FR-028 | Footer contains logo, tagline, quick links, crop categories and contact details. | The public footer provides standard brand and navigation information. | p. 6 | Explicit |
| FR-029 | Footer contains copyright year and social links using the new X logo. | The footer must avoid the old Twitter icon. | p. 6 | Explicit |
| FR-030 | Public pages use public layout. | Public layouts include navbar and footer. | p. 6 | Explicit |
| FR-031 | Dashboard pages use a separate dashboard layout. | Dashboard layout includes sidebar and top bar. | p. 6 | Explicit |
| FR-032 | Implement all listed routes. | The specified public, payment and role dashboard URLs are required. | pp. 6–7 | Explicit |
| FR-033 | Unknown routes show the Not Found page. | Invalid URLs must not produce generic errors. | p. 6 | Explicit |
| FR-034 | Dashboard routes are protected. | Logout or wrong-role access must be blocked. | p. 6 | Explicit |
| FR-035 | Wrong-role dashboard access redirects to the user's dashboard or Forbidden. | Users cannot view unauthorized dashboards. | p. 6 | Explicit |

### 4.3 Home Page

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-036 | Home page hero describes direct farm pre-ordering. | The headline and subtitle communicate the product purpose. | p. 7 | Explicit |
| FR-037 | Hero provides Browse and Sell buttons. | Users can enter the catalog or registration flow. | p. 7 | Explicit |
| FR-038 | Use Motion entrance, scroll or hover animation. | The interface must use meaningful animation. | p. 7 | Explicit |
| FR-039 | Show six latest open batches with available kg. | The home catalog highlights recent purchasable batches. | p. 7 | Explicit |
| FR-040 | Batch cards show required batch summary fields. | Cards must show image, title, crop, district, date, price, stock and farm. | p. 7 | Explicit |
| FR-041 | Each home batch card has a View Details action. | Buyers can open the complete batch page. | p. 7 | Explicit |
| FR-042 | Include a How KrishiHaat Works section. | Explain the purchase process in four stages. | p. 7 | Explicit |
| FR-043 | Include a second theme-matched extra section. | Add a professional supporting section selected by the team. | p. 7 | Explicit |

### 4.4 Batches and Pre-Orders

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-044 | Batches page lists all open batches. | Display every currently open listing. | p. 8 | Explicit |
| FR-045 | Use responsive 3/2/1-column batch grids. | Desktop, tablet and mobile receive appropriate grid layouts. | p. 8 | Explicit |
| FR-046 | Sold-out batches show Sold Out and disable ordering. | No buyer can start an order for zero stock. | p. 8 | Explicit |
| FR-047 | Show a friendly empty state. | Empty results must not look like an error. | p. 8 | Explicit |
| FR-048 | Batch details show complete batch and operator information. | The page must give the buyer enough information to decide. | p. 8 | Explicit |
| FR-049 | Missing batch IDs show Not Found. | Invalid detail URLs receive the custom 404 experience. | p. 8 | Explicit |
| FR-050 | Pre-order button is available only to buyers. | Operators and administrators cannot place buyer orders. | p. 8 | Explicit |
| FR-051 | Logged-out buyers are sent to login and returned afterward. | Authentication preserves the intended batch page. | p. 8 | Explicit |
| FR-052 | Ineligible or unavailable batches disable the order action. | The page explains sold-out, closed or past-harvest state. | p. 8 | Explicit |
| FR-053 | Order form pre-fills read-only name and email. | Identity comes from the logged-in session. | p. 8 | Explicit |
| FR-054 | Order form collects phone, delivery district and address. | Delivery information is required. | p. 8 | Explicit |
| FR-055 | Order form accepts quantityKg. | Buyers specify how many kilograms they want. | p. 8 | Explicit |
| FR-056 | Display the live calculated price summary. | Quantity × unit price plus delivery charge is visible while typing. | p. 8 | Explicit |
| FR-057 | Validate quantity in both client and server. | UI feedback and server security both apply. | p. 8 | Explicit |
| FR-058 | Server creates pending/unpaid order and unique transaction ID. | The order is initialized before payment. | p. 8 | Explicit |
| FR-059 | Server starts SSLCommerz payment after order creation. | Payment is initiated by the backend. | p. 8 | Explicit |

### 4.5 User Dashboard

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-060 | Use a collapsible role-aware dashboard sidebar. | Navigation changes according to role. | p. 8 | Explicit |
| FR-061 | Dashboard top bar shows photo, name, role and Home link. | The user always knows their account and can return to the public site. | p. 8 | Explicit |
| FR-062 | User overview shows four summary cards. | Total orders, active orders, purchased kg and spending are displayed. | p. 8 | Explicit |
| FR-063 | User orders table/cards show own orders only. | Buyers cannot see other users’ order records. | p. 8 | Explicit |
| FR-064 | Include order status and payment badges with unique colors. | Status is visually understandable. | p. 8 | Explicit |
| FR-065 | Add order-status filtering. | Buyers can filter All, Confirmed, Dispatched, Delivered, Cancelled or Failed. | p. 8 | Explicit |
| FR-066 | User payments page shows the buyer’s own payment records. | Payment history is isolated per buyer. | p. 8 | Explicit |

### 4.6 Operator Dashboard

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-067 | Operator overview uses MongoDB aggregation. | Statistics come from database aggregation pipelines. | p. 8 | Explicit |
| FR-068 | Operator overview displays total, open, sold kg and revenue cards. | These summarize operator performance. | p. 8 | Explicit |
| FR-069 | Verified operators have an Add Batch form. | Batch creation is a protected operator capability. | p. 9 | Explicit |
| FR-070 | Batch form has all required batch fields. | The form captures crop, title, description, image, district and commercial terms. | p. 9 | Explicit |
| FR-071 | Harvest date must be in the future. | The batch represents an upcoming harvest. | p. 9 | Explicit |
| FR-072 | All numeric values must be valid positive numbers. | Invalid batch quantities and prices are rejected. | p. 9 | Explicit |
| FR-073 | Operator identity fields are read-only and session-derived. | Name, email and farm cannot be spoofed in the form. | p. 9 | Explicit |
| FR-074 | New batches start open with availableKg equal to totalKg. | Inventory begins with full capacity. | p. 9 | Explicit |
| FR-075 | Operator batch table provides edit and delete actions under rules. | Operators can manage eligible own batches. | p. 9 | Explicit |
| FR-076 | Operator batch table provides dispatched, delivered and cancel actions. | Lifecycle changes are available in the UI. | p. 9 | Explicit |
| FR-077 | View Orders opens the buyer list for a batch. | Operators can manage fulfilment from the order list. | p. 9 | Explicit |
| FR-078 | Batch detail summary shows order, kg and revenue totals. | Operators receive an at-a-glance batch summary. | p. 9 | Explicit |

### 4.7 Admin Dashboard

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-079 | Admin overview shows total users, operators, waiting operators, batches and revenue. | Admin has platform-wide totals. | p. 9 | Explicit |
| FR-080 | Admin overview includes at least one aggregated chart. | Revenue by category or monthly orders is visualized. | p. 9 | Explicit |
| FR-081 | Admin crops page provides crop listing and add/edit operations. | Administrators manage crop master data. | p. 9 | Explicit |
| FR-082 | Admin crops page provides activate/deactivate and deletion actions. | Crop lifecycle is controllable. | p. 9 | Explicit |
| FR-083 | Admin users page shows account identity, role and verification status. | Administrators can review platform accounts. | p. 9 | Explicit |
| FR-084 | Admin users page filters by role. | Role-specific account review is possible. | p. 9 | Explicit |
| FR-085 | Admin can verify or unverify operators. | Verification status is reversible. | p. 9 | Explicit |
| FR-086 | Admin batches page is read-only. | Administrators monitor but do not directly fulfil batches. | p. 9 | Explicit |
| FR-087 | Admin transactions page shows all payments and valid revenue. | The administrator can review the complete payment history. | p. 9 | Explicit |
| FR-088 | Admin transaction status can be filtered. | VALID, FAILED and CANCELLED records can be isolated. | p. 9 | Explicit |

### 4.8 SSLCommerz

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-089 | Buyer payment starts only through a protected API. | Anonymous or unauthorized clients cannot initiate orders. | p. 10 | Explicit |
| FR-090 | Server validates inventory and order rules before payment initiation. | The backend not merely the client decides whether an order is valid. | p. 10 | Explicit |
| FR-091 | Server sends full order amount and buyer details to SSLCommerz. | Gateway initialization receives server-controlled data. | p. 10 | Explicit |
| FR-092 | GatewayPageURL is returned and redirects the browser. | The client sends the buyer to the SSLCommerz gateway. | p. 10 | Explicit |
| FR-093 | Success callback validates payment using val_id. | The server verifies success before confirming the order. | p. 10 | Explicit |
| FR-094 | Validation must confirm amount and transaction ID. | Incorrect or mismatched payment data is not accepted. | p. 10 | Explicit |
| FR-095 | Valid success creates confirmed/paid order state and decreases inventory. | Successful payment turns stock into sold stock. | p. 10 | Explicit |
| FR-096 | Valid success saves a VALID payment record. | The payment history records the validation result. | p. 10 | Explicit |
| FR-097 | Fail or cancel marks the order failed and saves the corresponding payment. | Failed/cancelled attempts remain auditable. | p. 10 | Explicit |
| FR-098 | Payment result pages show appropriate order or error content. | Buyers receive clear success/failure feedback. | p. 10 | Explicit |

### 4.9 AI

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-099 | Implement at least one useful Google Gemini AI feature. | AI is a required project feature, not optional. | p. 10 | Explicit |
| FR-100 | Gemini calls occur only from the Express server. | The API key stays outside the browser. | p. 10 | Explicit |
| FR-101 | AI API code belongs in modules/ai. | AI follows the modular server architecture. | p. 10 | Explicit |
| FR-102 | Give the AI a clear KrishiHaat-specific system instruction. | The model must remain relevant to the platform. | p. 10 | Explicit |
| FR-103 | Send real open-batch or crop data where relevant. | AI recommendations can use database context. | p. 10 | Explicit |
| FR-104 | AI UI includes loading and friendly error states. | Users receive feedback during and after failures. | p. 10 | Explicit |
| FR-105 | AI feature is reachable from navbar or dashboard. | Users can discover and use the feature. | p. 10 | Explicit |
| FR-106 | README explains the AI feature. | The submission documentation identifies and describes it. | p. 10 | Explicit |

### 4.10 Challenge Features

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| FR-107 | Batch search and filtering run on the server. | Search cannot be performed from already loaded client data. | p. 11 | Explicit |
| FR-108 | Search title/crop name and filter category/district. | Buyers can narrow the listing by common attributes. | p. 11 | Explicit |
| FR-109 | Support price and harvest-date sorting. | The list can be ordered from cheap to expensive or earliest harvest. | p. 11 | Explicit |
| FR-110 | Store search/filter/sort values in URL parameters. | Reloaded pages preserve discovery settings. | p. 11 | Explicit |
| FR-111 | Reset pagination to page one after discovery changes. | New search conditions begin from the first result. | p. 12 | Explicit |
| FR-112 | Issue JWT after login and send it on protected requests. | The backend authenticates each protected API call. | p. 11 | Explicit |
| FR-113 | Implement verifyToken, verifyUser, verifyOperator and verifyAdmin. | Four authorization checkpoints must exist. | p. 11 | Explicit |
| FR-114 | Missing or invalid token returns 401. | Authentication failure is unauthorized. | p. 11 | Explicit |
| FR-115 | Wrong role returns 403. | Authenticated users cannot perform another role’s operations. | p. 11 | Explicit |
| FR-116 | Create/update batch requires verified operator middleware. | Both operator role and verification are enforced. | p. 11 | Explicit |
| FR-117 | Authorization always uses the token email, not request email. | Request bodies or URLs cannot choose another identity. | p. 11 | Explicit |
| FR-118 | Pagination reads page and limit on the server. | The backend determines result slices. | p. 12 | Explicit |
| FR-119 | Use 9 batches per page. | Page size is fixed by the challenge requirement. | p. 12 | Explicit |
| FR-120 | Return batches, total, page and totalPages. | The API provides enough data for pagination controls. | p. 12 | Explicit |
| FR-121 | Prevent overselling with an atomic conditional batch update. | Inventory is updated safely under concurrent payments. | p. 12 | Explicit |
| FR-122 | Concurrent shortage marks the later order cancelled/refund pending. | If two buyers compete for the last stock, only eligible orders succeed. | p. 12 | Explicit |
| FR-123 | Keep valid payment record if oversell cancellation occurs. | It remains linked to an order requiring a refund. | p. 12 | Explicit |

---

## 5. Non-Functional Requirements

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| NFR-01 | Frontend must have at least 20 meaningful commits. | Client repository history should show phased implementation. | p. 2 | Explicit |
| NFR-02 | Server must have at least 12 meaningful commits. | Server repository history should show phased implementation. | p. 2 | Explicit |
| NFR-03 | Commit messages must be descriptive. | Git history must communicate change purpose. | p. 2 | Explicit |
| NFR-04 | README must contain project name and purpose. | Documentation identifies the application. | p. 2 | Explicit |
| NFR-05 | README must contain live URL and admin credentials. | Submission information must allow testing. | p. 2 | Explicit |
| NFR-06 | README must list key features and npm packages. | Documentation describes implementation scope and dependencies. | p. 2 | Explicit |
| NFR-07 | Frontend keys must use .env.local. | Browser configuration values should be environment-managed. | p. 2 | Explicit |
| NFR-08 | MongoDB, auth, payment and Gemini credentials use .env. | Secrets must not be embedded in source code. | p. 2 | Explicit |
| NFR-09 | Gemini secret must remain server-only. | Browser code must not receive the Gemini key. | p. 2 | Explicit |
| NFR-10 | Server follows feature-based modular architecture. | Route, controller, service and model are separated per feature. | p. 2 | Explicit |
| NFR-11 | The design must look professional and recruiter-ready. | Visual quality is part of the evaluation. | p. 2 | Explicit |
| NFR-12 | Color contrast, alignment and spacing must be polished. | UI must be readable and visually balanced. | p. 2 | Explicit |
| NFR-13 | Production deployment must have no CORS, 404 or 504 errors. | Core deployment paths must remain reachable. | p. 2 | Explicit |
| NFR-14 | Landing page must work without visible errors. | Initial page load is a release requirement. | p. 2 | Explicit |
| NFR-15 | Reloading private or public routes must not break the app. | Client-side routing and server routing must agree. | p. 2 | Explicit |
| NFR-16 | Reloaded private routes must preserve login state. | Session continuity is required after refresh. | p. 2 | Explicit |
| NFR-17 | Production domain must be in BetterAuth trusted origins. | Authentication must accept the deployed domain. | p. 2 | Explicit |
| NFR-18 | Production domain must be in server CORS allowed origins. | Cross-origin browser requests must be permitted securely. | p. 2 | Explicit |
| NFR-19 | SSLCommerz callback URLs must use deployed server URLs. | Live payments must not call localhost. | p. 2 | Explicit |
| NFR-20 | Dashboard UI is responsive on mobile and tablet. | Role interfaces must adapt to small screens. | p. 11 | Explicit |
| NFR-21 | Main public pages are fully responsive. | The public UI adapts to mobile, tablet and desktop. | p. 11 | Explicit |
| NFR-22 | Loading states or skeletons are required. | Slow requests must show meaningful loading feedback. | pp. 10–11 | Explicit |
| NFR-23 | Custom 404 is required. | Unknown routes receive a themed, usable page. | p. 10 | Explicit |
| NFR-24 | Toasts are required for major interactions. | Success and error feedback must be consistent and non-blocking. | p. 10 | Explicit |
| NFR-25 | Browser alerts are prohibited. | Native alert() must not be used for application feedback. | p. 10 | Explicit |
| NFR-26 | Confirmation modals are required before delete/cancel actions. | Destructive operations require explicit confirmation. | p. 10 | Explicit |
| NFR-27 | Seed data must cover required scenarios. | The demonstration database must support all flows. | pp. 10, 13 | Explicit |
| NFR-28 | Cards and images must maintain consistent dimensions. | Lists must remain visually aligned. | pp. 10–11 | Explicit |
| NFR-29 | Status badge colors must remain consistent across dashboards. | Status communication should be uniform. | pp. 8, 11 | Explicit |
| NFR-30 | MongoDB aggregation is required for operator and admin statistics. | Dashboard numbers cannot rely on unsupported client-side calculation. | pp. 1, 8–9 | Explicit |
| NFR-31 | No application code may be copied from similar module projects or assignments. | The implementation must be unique to KrishiHaat. | p. 2 | Explicit |
| NFR-32 | The live deployment must remain usable after submission. | Graders must be able to open and test the application. | p. 13 | Explicit |

---

## 6. Core Business Workflows

| ID | Workflow | Simple explanation | Source | Status |
|---|---|---|---|---|
| WF-01 | Account registration | User or operator chooses account type and submits profile. | pp. 5, 7 | Explicit |
| WF-02 | Operator verification | Admin reviews and marks operator verified. | pp. 5, 9 | Explicit |
| WF-03 | Crop administration | Admin creates active crops for batch selection. | pp. 3, 5 | Explicit |
| WF-04 | Batch creation | Verified operator chooses active crop and submits batch details. | pp. 5, 9 | Explicit |
| WF-05 | Browse and select batch | Buyer discovers an open batch and opens details. | pp. 1, 5 | Explicit |
| WF-06 | Pre-order creation | Server validates quantity and creates pending/unpaid order. | pp. 5, 8 | Explicit |
| WF-07 | Payment initiation | Server initializes SSLCommerz and redirects buyer. | p. 10 | Explicit |
| WF-08 | Valid payment confirmation | Server validates transaction, confirms order and reduces stock. | pp. 5, 10 | Explicit |
| WF-09 | Failed or cancelled payment | Order becomes failed and corresponding payment record is stored. | p. 5 | Explicit |
| WF-10 | Batch fulfilment | Operator marks batch dispatched, then delivered. | pp. 5, 9 | Explicit |
| WF-11 | Batch failure/cancellation | Cancelled batch makes confirmed orders cancelled/refund pending. | pp. 1, 5 | Explicit |
| WF-12 | Profile update | Logged-in user changes allowed profile fields. | p. 10 | Explicit |
| WF-13 | AI assistance | User or operator sends a prompt through the server to Gemini. | p. 10 | Explicit |
| WF-14 | Oversell prevention | Concurrent success callbacks compete for inventory atomically. | p. 12 | Explicit |

---

## 7. Business Rules and Constraints

| ID | Rule | Simple explanation | Source | Status |
|---|---|---|---|---|
| BR-01 | Exactly five application collections are required for project data. | users, crops, batches, orders and payments are the only counted collections. | p. 3 | Explicit |
| BR-02 | Only verified operators can create batches. | isVerified must be true. | p. 6 | Explicit |
| BR-03 | New batches use only active crops. | Inactive crops cannot be batch sources. | p. 6 | Explicit |
| BR-04 | Orders are allowed only for open, in-stock batches. | Closed or sold-out batches cannot accept pre-orders. | p. 6 | Explicit |
| BR-05 | Harvest date must not have passed. | The platform rejects orders after harvest date. | p. 6 | Explicit |
| BR-06 | Quantity is a whole number. | Decimal kilogram quantities are prohibited. | p. 6 | Explicit |
| BR-07 | Quantity is at least minOrderKg. | Smaller quantities are rejected. | p. 6 | Explicit |
| BR-08 | Quantity cannot exceed availableKg. | Buyers cannot order unavailable stock. | p. 6 | Explicit |
| BR-09 | Total amount is calculated by the server. | The client cannot submit a trusted total. | p. 6 | Explicit |
| BR-10 | Inventory decreases only after validated payment. | Pending or failed payments do not reserve or consume stock. | p. 6 | Explicit |
| BR-11 | At zero availableKg, batch is sold out. | Zero stock disables new orders. | p. 6 | Explicit |
| BR-12 | Open batches may be edited only by their operator. | Other roles and operators cannot edit it. | p. 6 | Explicit |
| BR-13 | TotalKg cannot become lower than already sold kg. | Editing cannot produce negative stock. | p. 6 | Explicit |
| BR-14 | Batch deletion requires no confirmed orders. | A batch with successful orders cannot be deleted. | p. 6 | Explicit |
| BR-15 | Crops used by batches cannot be deleted. | Reuse references must be preserved; only deactivate is allowed. | p. 6 | Explicit |
| BR-16 | Buyers see only their own orders. | Buyer data isolation is mandatory. | p. 6 | Explicit |
| BR-17 | Operators see only their own batches and related orders. | Operator data isolation is mandatory. | p. 6 | Explicit |
| BR-18 | Open batch may move only to dispatched or cancelled. | Those are the only allowed open-state transitions. | p. 5 | Explicit |
| BR-19 | Dispatched batch may move only to delivered. | Dispatch is an intermediate fulfilment state. | p. 5 | Explicit |
| BR-20 | Delivered and cancelled are final. | Final states cannot change to another status. | p. 5 | Explicit |
| BR-21 | Dispatch affects confirmed orders. | Confirmed orders become dispatched. | p. 5 | Explicit |
| BR-22 | Delivery affects dispatched orders. | Dispatched orders become delivered. | p. 5 | Explicit |
| BR-23 | Cancellation affects confirmed orders. | Confirmed orders become cancelled/refund_pending. | p. 5 | Explicit |
| BR-24 | Operators can edit batches only in open status. | Closed lifecycle states are read-only to the operator. | p. 6 | Explicit |
| BR-25 | Admin cannot register via public registration. | Public role selection has only buyer/operator choices. | p. 7 | Explicit |
| BR-26 | Crop names must be unique. | Duplicate crop names are prohibited. | p. 3 | Explicit |
| BR-27 | Crop isActive defaults to true. | A crop is usable unless explicitly inactive. | p. 3 | Explicit |
| BR-28 | Batch availableKg starts as totalKg. | No sales exist at creation. | p. 4 | Explicit |
| BR-29 | Order status defaults to pending. | Initial pre-order state is pending. | p. 4 | Explicit |
| BR-30 | Payment status defaults to unpaid. | Initial order has not paid. | p. 4 | Explicit |
| BR-31 | Payment currency is BDT. | All paid amounts use Bangladeshi taka. | p. 5 | Explicit |
| BR-32 | Payment record can exist after failed or cancelled attempt. | Transaction history must record unsuccessful gateway attempts. | p. 5 | Explicit |
| BR-33 | A batch uses one crop only. | No multi-crop batch is described. | p. 4 | Explicit |
| BR-34 | An order references one batch and quantity. | Buyers cannot combine multiple batches in one order. | p. 4 | Explicit |

---

## 8. External Integrations and Dependencies

| ID | Integration/dependency | Simple explanation | Source | Status |
|---|---|---|---|---|
| EXT-01 | BetterAuth | Handles registration and login. | pp. 2–3, 7 | Explicit |
| EXT-02 | MongoDB | Stores users and application data. | pp. 2–5 | Explicit |
| EXT-03 | Mongoose | Defines and enforces collection models. | pp. 2–5 | Explicit |
| EXT-04 | SSLCommerz sandbox | Processes live-style test payments. | pp. 1, 10 | Explicit |
| EXT-05 | Google Gemini API | Supports an in-app AI feature. | pp. 1, 10 | Explicit |
| EXT-06 | ImgBB or another image host | Hosts profile and crop/batch images. | pp. 3–4, 9 | Explicit |
| EXT-07 | Google Login/OAuth | Provides alternate buyer authentication. | p. 7 | Explicit |
| EXT-08 | Recharts or another chart library | Visualizes admin aggregation data. | p. 9 | Explicit |
| EXT-09 | Motion/Framer Motion | Provides homepage and card animation. | p. 7 | Explicit |
| EXT-10 | Sonner/react-hot-toast or equivalent | Provides toasts. | p. 10 | Explicit |
| EXT-11 | X social-link destination | The footer links to the platform’s social media without the old bird icon. | p. 6 | Explicit |
| EXT-12 | Live hosting and deployed domain | Runs the frontend and backend in production. | pp. 2, 13 | Explicit |

---

## 9. Explicit Technical Requirements

| ID | Requirement | Simple explanation | Source | Status |
|---|---|---|---|---|
| TECH-01 | Frontend: Next.js App Router. | Use Next.js App Router architecture. | p. 12 | Explicit |
| TECH-02 | Frontend UI library may use Hero UI, Daisy UI or shadcn/ui. | A UI/component framework is permitted. | p. 12 | Explicit |
| TECH-03 | Frontend language may be TypeScript or JavaScript. | Both are accepted. | p. 12 | Explicit |
| TECH-04 | Backend: Node.js and Express.js. | Use Express as the HTTP server. | p. 12 | Explicit |
| TECH-05 | Backend modular pattern uses feature modules. | Organize crop, batch, order, payment and AI features independently. | p. 2 | Explicit |
| TECH-06 | Each feature module contains route, controller, service and Mongoose model. | Modules follow a consistent server structure. | p. 2 | Explicit |
| TECH-07 | Backend language may be TypeScript or JavaScript. | Both are accepted. | p. 12 | Explicit |
| TECH-08 | Use JWT for role authorization. | Protected APIs use bearer JWTs. | pp. 11–12 | Explicit |
| TECH-09 | Protected client requests use Authorization Bearer format. | The browser sends the token in the header. | p. 11 | Explicit |
| TECH-10 | Use MongoDB findOneAndUpdate with atomic increment protection. | Oversell prevention must not use read-modify-write JavaScript. | p. 12 | Explicit |
| TECH-11 | Use MongoDB aggregation for operator and admin statistics. | Dashboards use server-side aggregation. | pp. 8–9 | Explicit |
| TECH-12 | Use URL search parameters for discovery controls. | Search state remains shareable and reload-safe. | p. 11 | Explicit |
| TECH-13 | Use server pagination with 9 records per page. | Data must be sliced and counted in the backend. | p. 12 | Explicit |
| TECH-14 | Separate public layout and dashboard layout. | The application has two primary shell structures. | p. 6 | Explicit |
| TECH-15 | Seed at least 8 crops. | Crop master data must include enough categories for testing. | p. 10 | Explicit |
| TECH-16 | Seed at least 2 verified operators. | Seed accounts must support operator workflows. | p. 10 | Explicit |
| TECH-17 | Seed at least 10 batches. | The catalog must contain sufficient listings. | p. 10 | Explicit |
| TECH-18 | Seed sold-out, dispatched and delivered batches. | State examples must be available. | pp. 10, 13 | Explicit |
| TECH-19 | Seed paid orders. | Payment and fulfilment dashboards need data. | p. 10 | Explicit |
| TECH-20 | Submission requires server and client repository links. | Separate source repositories must be provided. | p. 13 | Explicit |
| TECH-21 | Submission requires live site link and test credentials. | The application must be immediately reviewable. | p. 13 | Explicit |

---

## 10. Ambiguous, Missing or Conflicting Requirements

| ID | Issue | Explanation | Source | Status |
|---|---|---|---|---|
| AMB-01 | “Exactly five collections” conflicts with BetterAuth-created auth collections. | The document clarifies that BetterAuth collections are excluded, but exact behavior should be confirmed for test verification. | p. 3 | Unclear |
| AMB-02 | Crop category list is complete, but category order and display labels are not standardized. | The application must implement the five named categories exactly. | p. 3 | Explicit/unclear |
| AMB-03 | Bangladesh district list is required but not supplied. | The 64-district dropdown needs an authoritative source and spelling standard. | p. 7 | Unclear |
| AMB-04 | Profile image upload rule is described but no provider contract is specified. | The project may use ImgBB or another image host, but selection and failure behavior are unspecified. | p. 3 | Unclear |
| AMB-05 | “No overselling” inventory protection occurs after payment validation. | Pending orders do not reserve stock, so several successful payments may compete for one stock unit. | pp. 6, 12 | Unclear |
| AMB-06 | A cancelled oversold order keeps a VALID payment and becomes refund_pending. | The actual external refund or refund approval process is not defined. | p. 12 | Unclear |
| AMB-07 | Batch cancellation says confirmed orders become cancelled/refund_pending. | It is unclear whether failed payment or unpaid pending orders are also changed. | p. 5 | Explicit/conflicting |
| AMB-08 | Failed or cancelled payments mark an order failed. | The order schema also permits cancelled status, but gateway cancel/fail mapping is not fully clear. | p. 5 | Unclear |
| AMB-09 | PaymentStatus values do not clearly cover failed/cancelled gateway attempts. | Failed/cancelled order is not paired with an explicit paymentStatus rule. | pp. 4–5 | Unclear |
| AMB-10 | One order can have more than one failed/payment attempt and one valid record. | Retry behavior and tranId reuse are not specified. | p. 5 | Unclear |
| AMB-11 | Operator and buyer see order lists, but buyer list visibility is not explicitly constrained by status. | It is unclear whether operator details include pending and failed orders or confirmed only. | pp. 2, 9 | Unclear |
| AMB-12 | HarvestDate is described as both future at creation and order-close date. | It is not clear whether cut-off is at midnight, local Bangladesh time or exact timestamp. | pp. 4, 6 | Unclear |
| AMB-13 | Delivery charge is flat per order. | It is unclear whether district or kg changes the charge. | pp. 1, 4 | Explicit/unclear |
| AMB-14 | Admin “manages users” is broad. | It is unclear which fields, if any, admins can edit beyond verification. | pp. 2, 9 | Unclear |
| AMB-15 | Batch delete is allowed only with no confirmed orders. | It is unclear how pending or failed orders affect deletion. | p. 6 | Unclear |
| AMB-16 | Crop delete only prohibited for crops used by batches. | It is unclear whether the delete record removes an inactive crop with no batches. | p. 6 | Unclear |
| AMB-17 | Operator edit may change totalKg. | It is unclear whether crop, harvest date or district can also be edited. | p. 9 | Unclear |
| AMB-18 | Status change API requirements are incomplete. | Required endpoints or request payloads are not listed outside challenge API examples. | pp. 11–12 | Unclear |
| AMB-19 | Search/filter API endpoint is not named. | The batch service and URL controls are described but the route contract is missing. | p. 11 | Unclear |
| AMB-20 | JWT expiration, refresh and logout behavior are not specified. | Session duration and renewal rules are absent. | pp. 11–12 | Unclear |
| AMB-21 | Google login role default is stated, but district/phone/address collection is not. | Required profile fields may remain incomplete after OAuth login. | p. 7 | Unclear |
| AMB-22 | AI feature choice is open-ended. | Multiple valid implementations are allowed, making acceptance criteria less uniform. | p. 10 | Unclear |
| AMB-23 | Real AI data injection is “where sensible.” | The exact context, privacy filtering and maximum payload are unspecified. | p. 10 | Unclear |
| AMB-24 | Free-tier AI failure behavior is requested but no fallback is specified. | Friendly error is required, but whether data or cached responses are used is not. | p. 10 | Unclear |
| AMB-25 | Optional dark mode and Bangla toggle are described as optional. | It is unclear whether 2-of-5 standalone requirements are also challenge grading conditions. | p. 12 | Unclear |
| AMB-26 | “Complete all 4 challenges” is mandatory. | Optional requirements are separate and 2–5 can be completed for distinction. | p. 12 | Explicit/unclear |
| AMB-27 | Submission asks for operator/user test accounts but does not specify operator roles. | Verified operator account and normal buyer account are implied. | p. 13 | Explicit |
| AMB-28 | README requires environment setup, but exact server/client setup expectations are not stated. | Installation and run instructions may vary. | p. 2 | Unclear |
| AMB-29 | There is no explicit browser support matrix or accessibility standard. | WCAG level, supported browsers and assistive technology are not defined. | pp. 10–11 | Unclear |
| AMB-30 | No performance targets or response-time targets are stated. | Capacity, latency and load limits cannot be measured. | Entire document | Unclear |
| AMB-31 | No backup, disaster recovery or data-retention rule is stated. | Operational expectations are missing. | Entire document | Unclear |
| AMB-32 | No password recovery or account deletion requirement is stated. | Authentication scope is incomplete. | pp. 6–7 | Unclear |
| AMB-33 | No session timeout or concurrent-session rule is stated. | Security lifecycle behavior is undefined. | pp. 7, 11 | Unclear |
| AMB-34 | No minimum order or maximum order beyond stock is stated. | Quantity limits depend on batch-specific minOrderKg and available stock. | p. 6 | Explicit |
| AMB-35 | The “Sold Out” state is derived from availableKg, not stored status. | UI and API interpretation should be consistent. | pp. 1, 8 | Explicit/unclear |
| AMB-36 | “404 if batch does not exist” and dashboard 403 behavior may require custom Forbidden page. | The document permits Forbidden but does not require a specific route. | pp. 6, 8 | Unclear |

---

## 11. Important Edge Cases

| ID | Edge case | Required behavior | Source | Status |
|---|---|---|---|---|
| EDGE-01 | Available stock is lower than minimum order. | The batch may need to show sold out or disabled with a clear reason. | p. 6 | Inferred |
| EDGE-02 | Two buyers validate payment simultaneously for final stock. | Only one payment may consume the stock; loser becomes cancelled/refund pending. | p. 12 | Explicit |
| EDGE-03 | Quantity is decimal or zero. | Reject as invalid. | p. 6 | Explicit |
| EDGE-04 | Quantity is below minOrderKg or above availableKg. | Reject in client and server. | p. 6 | Explicit |
| EDGE-05 | Client submits a fabricated totalAmount. | Ignore it and calculate on server. | p. 6 | Explicit |
| EDGE-06 | SSLCommerz returns success but amount or tran_id differs. | Do not confirm order or decrease inventory. | p. 10 | Explicit |
| EDGE-07 | SSLCommerz success callback is replayed. | System should not create duplicate confirmation or decrease stock twice. | p. 10 | Inferred |
| EDGE-08 | Batch harvest date passes while order form is open. | Server must revalidate and disable or reject order. | p. 6 | Inferred |
| EDGE-09 | Batch status changes while payment is pending. | Success validation must confirm batch remains open and eligible. | p. 12 | Inferred |
| EDGE-10 | Batch is cancelled after payment but before dispatch. | Confirmed orders move to cancelled/refund_pending. | p. 5 | Explicit |
| EDGE-11 | Operator tries to lower totalKg below sold kg. | Reject edit. | p. 6 | Explicit |
| EDGE-12 | Operator edits dispatched/delivered/cancelled batch. | Reject edit because only open batches are editable. | p. 6 | Explicit |
| EDGE-13 | Admin tries to delete crop referenced by a batch. | Reject with error toast. | p. 6 | Explicit |
| EDGE-14 | Admin tries to delete batch with confirmed orders. | Reject delete. | p. 6 | Explicit |
| EDGE-15 | Buyer navigates to another role’s dashboard. | Redirect or Forbidden; never expose unauthorized data. | p. 6 | Explicit |
| EDGE-16 | JWT is missing or expired. | Return 401 for protected requests. | p. 11 | Explicit/inferred |
| EDGE-17 | Authenticated wrong role calls operator/admin API. | Return 403. | p. 11 | Explicit |
| EDGE-18 | Logged-in operator is unverified and submits batch. | Reject via verified-operator middleware. | p. 11 | Explicit |
| EDGE-19 | Email belongs to a different account than URL/body identity. | Ignore request identity and use token email. | p. 11 | Explicit |
| EDGE-20 | Search/filter/sort changes while on a later page. | Reset to page one. | p. 12 | Explicit |
| EDGE-21 | Page number is invalid or below one. | Normalize to first page. | p. 12 | Explicit |
| EDGE-22 | Search has no matching batches. | Show friendly empty state. | p. 8 | Explicit |
| EDGE-23 | Gemini call fails or limit is reached. | Show friendly error and preserve the user action. | p. 10 | Explicit |
| EDGE-24 | Profile image upload fails or URL is empty. | Behavior is not stated; should preserve previous profile image unless explicitly removed. | pp. 3, 10 | Inferred |
| EDGE-25 | User refreshes after login or on a private route. | Session should persist and private route should remain accessible. | p. 2 | Explicit |
| EDGE-26 | User refreshes callback or payment result route. | Route should remain functional without redirect to login unexpectedly. | pp. 2, 10 | Explicit |
| EDGE-27 | The live server experiences CORS, 404 or 504. | Deployment must remain functional across all tested routes. | p. 2 | Explicit |
| EDGE-28 | Public batch route receives an invalid ObjectId. | Return or show Not Found instead of a server error. | p. 8 | Inferred |
| EDGE-29 | Batch has no buyer, but sold/total and revenue values are requested. | Aggregations should return zero rather than missing values. | pp. 8–9 | Inferred |
| EDGE-30 | Admin filters operator waiting status. | Use isVerified false and maintain waiting count. | p. 9 | Explicit |

---

## 12. Questions That Need Clarification

| ID | Question | Why it matters |
|---|---|---|
| CLAR-01 | Should pending pre-orders reserve stock, or should stock decrease only after successful payment exactly as stated? | This determines overselling and competing-buyer behavior. |
| CLAR-02 | If payment succeeds but stock is insufficient, who triggers the refund and when? | Refund Pending is stated, but no refund operation is specified. |
| CLAR-03 | What exact state should a failed or cancelled gateway attempt have in paymentStatus and order status? | The two status models are not fully mapped. |
| CLAR-04 | Is a failed payment retry allowed for the same pending order or a new order/transaction ID? | Affects duplicate orders and payment records. |
| CLAR-05 | Can an operator edit category, crop, district or harvest date after creation, or only the listed fields? | Batch editing scope is incomplete. |
| CLAR-06 | Which fields may the Admin edit when managing users? | “Manage users” is broader than verify/unverify. |
| CLAR-07 | What happens to pending or failed orders when a batch is deleted or cancelled? | Batch deletion/cancellation edge behavior is unclear. |
| CLAR-08 | When harvesting is cancelled due to weather, should operator cancellation require evidence or reason text? | No cancellation reason or supporting field is required. |
| CLAR-09 | What exact timezone and cut-off time applies to harvestDate? | Determines whether same-day orders are allowed. |
| CLAR-10 | Which 64 district values and spelling convention must be used? | District filtering and seed data need a canonical list. |
| CLAR-11 | What crop category labels and sorting names should appear in the UI? | The category values are known but presentation is flexible. |
| CLAR-12 | Which image upload provider and file restrictions are expected? | Image host, file size and accepted formats are unspecified. |
| CLAR-13 | Which AI feature will be selected for implementation? | There are several acceptable options with different scopes. |
| CLAR-14 | What Gemini fallback is expected when free-tier quota is reached? | The friendly-error requirement may need a fallback policy. |
| CLAR-15 | Which JWT lifetime and refresh mechanism are expected? | The authentication security lifecycle is unspecified. |
| CLAR-16 | Is password reset or account deletion required? | Not mentioned in the assignment. |
| CLAR-17 | Is profile completion required after Google login when phone/district/address are missing? | OAuth registration may leave required fields blank. |
| CLAR-18 | Which exact API routes are required for batch status changes and discovery? | The assignment gives examples but not a complete API map. |
| CLAR-19 | Should a batch become unavailable immediately at harvestDate or only after a time cut-off? | Date-only and timestamp semantics differ. |
| CLAR-20 | Are rating/review, invoice PDF, translation and dark mode separate optional features or future enhancements? | The total optional feature count is unclear. |
| CLAR-21 | What is considered a “meaningful” commit for commit-count grading? | The assignment gives minimum counts but no commit-quality rubric. |
| CLAR-22 | What browser support and minimum mobile/tablet dimensions are required? | Responsive acceptance is visual and not quantitatively defined. |
| CLAR-23 | Is payment cancellation on SSLCommerz a failed order or cancelled order with refunded status? | Status mapping remains ambiguous. |
| CLAR-24 | Can a buyer place several orders for the same batch before harvest? | No rule explicitly limits repeat or simultaneous orders. |
| CLAR-25 | Are all email identities case-insensitive and unique? | BetterAuth likely treats registration identity consistently, but uniqueness rules should be confirmed. |
| CLAR-26 | Should admin test credentials be seeded in README and database? | Submission requires credentials but provisioning is unclear. |

## Requirements Summary

- The assignment is a full 13-page functional specification.
- It clearly defines 3 stakeholder roles, 5 MongoDB collections and 4 mandatory challenge features.
- The most detailed areas are authentication, dashboards, payments and role authorization.
- The least defined areas are refunds, exact state mappings, operational security thresholds and acceptance criteria for optional features.
- No source document has been modified or deleted.

**This analysis is complete and ready for review. I will not proceed to architecture or implementation without approval.**
