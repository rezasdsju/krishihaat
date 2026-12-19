# KrishiHaat — Requirements Review

## Review Scope

This review compares [INITIAL_ANALYSIS.md](INITIAL_ANALYSIS.md) with the original project brief:

- Original project brief (13-page functional specification, supplied separately)
- Original document length: 13 pages

The purpose of this document is to identify review findings. It does not approve new requirements or replace the original project brief.

## 1. Review Summary

The initial analysis is generally complete and does not materially omit the main business scope.

It correctly identifies:

- Three stakeholder roles: User/Buyer, Operator and Admin
- The five application data collections
- BetterAuth and MongoDB
- SSLCommerz payment flow
- Gemini AI integration
- MongoDB aggregation dashboards
- Server-side search/filter/sort/pagination
- JWT role middleware
- Atomic inventory protection
- 7-day-scope-ready main, challenge and optional requirements

However, the initial analysis has a few classification, precision and coverage issues described below.

## 2. Missing, Incorrect or Duplicated Findings

| ID | Classification | Finding | Source | Disposition |
|---|---|---|---|---|
| RV-001 | Incorrect classification | AMB-01 describes BetterAuth's five-collection clarification as a conflict. The project brief explicitly says BetterAuth auto-created auth collections are not counted among the five application collections. | Project brief p. 3; Initial AMB-01 | Not a conflict. The implementation may have additional BetterAuth collections, while KrishiHaat application Mongoose models remain users, crops, batches, orders and payments. |
| RV-002 | Overstated ambiguity | AMB-05 calls atomic overselling protection unclear. The stock policy is explicit: pending or failed activity does not reduce stock; stock decreases only after validated payment. The implementation of concurrency protection is also explicit. | Project brief pp. 6, 12; Initial AMB-05 | Keep atomic update as explicit. Ambiguity remains only for whether pending pre-orders reserve stock or when the external refund occurs. |
| RV-003 | Overstated ambiguity | AMB-07 labels batch cancellation as a possible conflict. The project brief explicitly says only confirmed orders become cancelled/refund_pending; it does not say pending or failed orders become cancelled. | Project brief p. 5; Initial AMB-07 | Not a documented conflict. It is an unresolved treatment of pending/failed orders, not a reinterpretation of the confirmed-order rule. |
| RV-004 | Incomplete status detail | The initial analysis lists allowed batch transitions and basic payment mapping, but should state order transitions separately and clearly. | Project brief pp. 4–5 | Required for implementation and testing. See status-transition section below. |
| RV-005 | Missing callback-idempotency finding | The initial analysis mentions replayed callbacks only as an inferred edge case, EDGE-07, and does not give it explicit implementation acceptance criteria. | Project brief p. 12; Initial EDGE-07 | Duplicate callbacks are a likely payment-system risk, but the project brief does not explicitly require idempotency. Recommended implementation is not an approved requirement. |
| RV-006 | Missing BetterAuth/JWT responsibility boundary | The initial analysis describes both systems but does not clearly distinguish BetterAuth session/account responsibilities from JWT API authorization responsibilities. | Project brief pp. 7, 11–12 | This distinction must be documented. The exact method for issuing a JWT from BetterAuth login is unresolved. |
| RV-007 | Missing submission verification details | The initial analysis has TEST/submission requirements at a high level but does not explicitly call out all seeded-flow and test-account evidence. | Project brief p. 13 | Explicit mandatory submission items are: admin credentials, verified-operator credentials, buyer credentials, live site link and server/client repositories. Seed data must cover open, sold-out, dispatched and delivered batches and paid orders. |
| RV-008 | Possible overstatement | BR-12 says open batches may be edited only by "their operator," while the project brief states operators may edit a batch only while open. Ownership is strongly implied by operator data isolation and owner status transitions, but the sentence in the general rule does not separately state ownership. | Project brief p. 6 | Treat owner-only edit as the safest project rule and document it as recommended/inferred rather than changing the explicit text. |
| RV-009 | Duplicate findings | AMB-05, EDGE-02 and FR-121/FR-122 overlap. They describe the same atomic stock and overselling behavior. | Initial multiple entries | Duplication is acceptable if IDs remain traceable, but acceptance criteria should have one consolidated critical section. |
| RV-010 | Duplicate findings | AMB-07 and AMB-09 overlap with batch-cancellation and paymentStatus mapping. | Initial AMB-07, AMB-09 | Consolidated unresolved decisions are listed in Section 5. |

## 3. Explicit Project Requirements Requiring Preservation

The following requirements are explicit and must not be weakened or reinterpreted:

1. Exactly five application data collections: users, crops, batches, orders and payments.
2. BetterAuth users collection is the KrishiHaat users collection and receives additional fields.
3. BetterAuth's automatically created session, account and verification collections are outside the five-counted application collections.
4. The crop is shared master data and cannot be deleted after use.
5. Orders are initiated as pending/unpaid.
6. Valid SSLCommerz success changes an order to confirmed/paid and reduces inventory.
7. Fail or cancel changes an order to failed and creates a FAILED or CANCELLED payment record.
8. Inventory decreases only after validated payment.
9. Available stock of zero means Sold Out.
10. Open/dispatched/delivered/cancelled batch transitions are restricted to owners and allowed next states.
11. Atomic conditional inventory update is required for payment validation.
12. JWT and role middleware protections are mandatory for challenge grading.
13. Search/filter/sort and pagination run on the server.
14. 9 batches per page is mandatory.
15. Google Gemini calls must remain on the server.
16. All dashboard routes must be protected.
17. Production callbacks must use deployed server URLs.
18. The server must use the feature-based modular pattern.
19. Seed data and test accounts are mandatory.

## 4. Critical Business Logic Review

### 4.1 Order and Payment Status Transitions

#### Explicit transitions

| Trigger | Order status | paymentStatus | Batch/payment effect |
|---|---|---|---|
| Buyer creates order | pending | unpaid | No inventory change |
| Validated successful payment | confirmed | paid | Save VALID payment; reduce availableKg |
| Failed payment | failed | Project brief does not explicitly change | Save FAILED payment |
| Cancelled payment | failed | Project brief does not explicitly change | Save CANCELLED payment |
| Operator marks batch dispatched | confirmed order becomes dispatched | paid remains paid | Batch becomes dispatched |
| Operator marks batch delivered | dispatched order becomes delivered | paid remains paid | Batch becomes delivered |
| Operator cancels open batch | confirmed order becomes cancelled | refund_pending | Batch becomes cancelled |
| Valid payment loses atomic stock check | cancelled | refund_pending | Keep VALID payment record; no stock consumed |

#### Missing explicit mappings

The following do not have complete project brief decisions:

- Whether pending or failed/cancelled orders change to failed on a gateway callback
- Whether order `paymentStatus` changes when a fail or cancel callback occurs
- Whether a failed/cancelled attempt can use the same tranId or whether each attempt gets a new one
- Whether a later valid payment can be attached to the same order after earlier failures
- Whether cancelled oversell and batch-cancellation states use the same refund workflow

These are unresolved. They must not be silently resolved as unrelated extra requirements.

### 4.2 SSLCommerz Validation

#### Explicit requirements

- Initialize payment from a protected API.
- Server recalculates `totalAmount`.
- Save pending/unpaid order with a unique tranId.
- Call SSLCommerz with:
  - total_amount
  - currency BDT
  - tran_id
  - buyer details
  - deployed success_url
  - deployed fail_url
  - deployed cancel_url
- Return GatewayPageURL and redirect.
- On success, call SSLCommerz Validation API using val_id.
- Validation must confirm that amount and tran_id match.
- Only then confirm the order and save payment as VALID.

#### Inferred implementation control

The initial analysis correctly identifies replayed callbacks and mismatched validation as dangerous. The original project brief does not explicitly require callback signature verification or database idempotency, but these controls are a reasonable small-scope implementation recommendation.

The following should remain classified as recommendations:

- Reject a success callback if order ownership is already unavailable or finalized.
- Ensure repeated processing of one successful transaction cannot decrease stock twice.
- Ensure repeated processing of one successful VALID valId does not create duplicate payment records.
- Keep gateway callback endpoints server-side and deployed.

### 4.3 Inventory and Overselling

#### Explicit requirements

- Quantity is whole number, at least minOrderKg and no greater than availableKg.
- Total amount is not trusted from the client.
- Inventory changes only after a successful validated payment.
- At availableKg 0, the batch is Sold Out.
- The success route must use the conditional atomic update:
  - batch ID matches
  - status is open
  - availableKg is at least quantityKg
  - decrease availableKg by quantityKg atomically
- If the update returns null, the kg is gone; mark the order cancelled/refund_pending and preserve the VALID payment record for refund.

#### Unresolved inventory point

The project brief does not reserve quantity when an order becomes pending. This means two buyers can pass initial validation and compete at callback time. This is the intended overselling scenario and must be handled by the explicit atomic conditional update. Pending orders do not reduce stock.

### 4.4 Duplicate Callbacks and Multiple Payment Attempts

The original data design permits:

- Orders to have one or more payment records
- One failed attempt followed by a valid attempt
- Each payment record to have an orderId and tranId

The original text does not specify:

- Reuse of the tranId
- New tranId for each retry
- Maximum retries
- Callback replay handling
- When a callback is considered final

These decisions are unresolved. For a seven-day scope, a simple implementation may use one order plus one or more payment records, but the retry policy must be chosen explicitly before coding.

### 4.5 Batch Cancellation and Refund Handling

#### Explicit requirements

- Only an owner operator may cancel an open batch.
- Confirmed orders become cancelled.
- Their paymentStatus becomes refund_pending.
- Delivered and cancelled are final batch states.
- No external refund API or refund completion state is specified.

#### Inferred/recommended behavior

- Pending and failed gateway attempts should not be changed merely because of batch cancellation because the explicit project brief rule applies to confirmed orders.
- Oversold valid payments and harvest-failure cancellations are both stored with refund_pending, but the project brief does not define a shared refund process.
- No refund-completed status is required unless added as an optional implementation choice.

### 4.6 BetterAuth and JWT Responsibilities

#### Explicit BetterAuth responsibilities

- MongoDB adapter
- Registration and login
- Google login
- Additional role/profile fields
- Default role user
- Default isVerified false
- Trusted production domain

#### Explicit JWT responsibilities

- Token obtained after login
- Authorization: Bearer <token> on protected requests
- verifyToken, verifyUser, verifyOperator and verifyAdmin
- 401 for missing/invalid token
- 403 for wrong role
- Authorization uses token email
- Verified operator also required for batch create/update

#### Unresolved integration

The project brief does not prescribe whether JWT is BetterAuth-generated or a custom Express JWT created after login. A simple 7-day implementation should choose one documented method. This decision is not currently an approved requirement.

## 5. Unresolved Decisions

The priority unresolved decisions are:

| ID | Decision | Project impact |
|---|---|---|
| REV-Q01 | If and how pending pre-orders reserve stock | Concurrency behavior and oversell UX |
| REV-Q02 | How fail/cancel callbacks map to paymentStatus | Payment dashboard and order-status accuracy |
| REV-Q03 | Whether retries create a new tranId or reuse the order tranId | Payment records and callback validation |
| REV-Q04 | Whether callback replay is prevented and how | Duplicate confirmation/payment/stock protection |
| REV-Q05 | Whether batch cancellation changes pending or failed orders | Batch cancellation scope |
| REV-Q06 | What happens to an external refund after refund_pending | Operational but not explicitly defined |
| REV-Q07 | How BetterAuth login provides the JWT used by challenge middleware | Authentication integration |
| REV-Q08 | Whether profile fields missing after Google login must be completed | Ordering and delivery data completeness |
| REV-Q09 | Exact harvest-date cut-off timezone | Order eligibility |
| REV-Q10 | Canonical 64-district list and spelling | Registration, filtering and seed data |
| REV-Q11 | Exact batch edit fields other than totalKg | Operator edit form scope |
| REV-Q12 | Exact Admin management beyond verification | Admin user dashboard scope |
| REV-Q13 | Whether browser support and accessibility have defined targets | UI acceptance criteria |

## 6. Recommended Solutions — Not Approved Requirements

The following are concise 7-day implementation recommendations:

1. Use one order record per checkout attempt until a valid payment; store gateway attempts in payments.
2. Generate a unique tranId for each checkout attempt and keep it immutable after creation.
3. On fail/cancel callback, keep order status failed and add FAILED or CANCELLED to payments.
4. Leave failed/cancelled order paymentStatus unpaid unless a later confirmed payment changes it.
5. On valid callback, use a database update that atomically checks batch status and stock.
6. Add an idempotency guard for repeated success callbacks using orderId plus valId or tranId.
7. For batch cancellation, change confirmed paid orders to cancelled/refund_pending only.
8. Use BetterAuth for account/session, profile fields and MongoDB user storage.
9. Use a short-lived custom JWT only if needed to satisfy the project brief's protected API middleware challenge.
10. Add no refund integration, invoice service or review system unless an optional requirement is later approved.

## 7. Mandatory Project Coverage Checklist

| Requirement area | Covered in initial analysis | Review result |
|---|---|---|
| Project overview and objectives | Yes | Complete |
| Three roles | Yes | Complete |
| Layout, routes and navigation | Yes | Complete |
| BetterAuth registration/login/Google login | Yes | Complete |
| Operator verification | Yes | Complete |
| Home page and batch cards | Yes | Complete |
| Batch details and pre-order form | Yes | Complete |
| User dashboard | Yes | Complete |
| Operator dashboard | Yes | Complete |
| Admin dashboard | Yes | Complete |
| Profile route | Yes | Complete |
| SSLCommerz flow | Yes | Complete; status and retry mappings need clarification |
| Gemini AI feature | Yes | Complete |
| Loading, 404, toasts and empty states | Yes | Complete |
| Seed data | Yes | Complete |
| UI responsiveness | Yes | Complete |
| Challenge 1 server search/filter/sort | Yes | Complete |
| Challenge 2 JWT and role middleware | Yes | Complete; BetterAuth/JWT integration unresolved |
| Challenge 3 server pagination | Yes | Complete |
| Challenge 4 no overselling | Yes | Complete; callback and refund edge cases need clarification |
| Optional requirements | Yes | Complete |
| Tech stack | Yes | Complete |
| Submission credentials, live link and repositories | Yes | Complete |
| Deployment and reload requirements | Yes | Complete |

**Missing mandatory requirements:** none identified in the initial analysis.

## 8. Testable Acceptance Criteria

### Authentication and Roles

- AC-001: Registering with role `admin` still saves role `user`.
- AC-002: Registering an operator saves isVerified false.
- AC-003: Password under six characters or missing upper/lowercase is rejected.
- AC-004: Invalid credentials show an error toast.
- AC-005: Google-login account receives role `user`.
- AC-006: Unverified operator can log in but cannot call batch-create APIs.
- AC-007: Missing token returns 401.
- AC-008: Invalid token returns 401.
- AC-009: Authenticated buyer calling an operator/admin API receives 403.
- AC-010: Protected APIs read identity from token email, not request URL/body email.
- AC-011: Wrong-role dashboard route redirects to the user's dashboard or shows Forbidden.
- AC-012: Private route remains logged in after a page reload.

### Crop and Batch

- AC-013: Inactive crop cannot be used to create a batch.
- AC-014: Unverified operator cannot create a batch.
- AC-015: New batch status is open and availableKg equals totalKg.
- AC-016: A batch's harvestDate must be in the future at creation.
- AC-017: Duplicate crop name is rejected.
- AC-018: Crop referenced by one or more batches cannot be deleted.
- AC-019: Operator cannot edit another operator's batch.
- AC-020: Operator cannot edit dispatched, delivered or cancelled batch.
- AC-021: totalKg cannot be changed below sold kg.
- AC-022: Batch deletion succeeds only when there are no confirmed orders.
- AC-023: Open batch can move only to dispatched or cancelled.
- AC-024: Dispatched batch can move only to delivered.
- AC-025: Delivered and cancelled batch statuses remain final.
- AC-026: Cancelling a batch changes confirmed orders to cancelled/refund_pending.

### Order and Quantity

- AC-027: Buyer can order only from open batch.
- AC-028: Buyer cannot order after harvestDate.
- AC-029: Decimal, zero or negative quantity is rejected.
- AC-030: Quantity below minOrderKg is rejected.
- AC-031: Quantity above availableKg is rejected.
- AC-032: Server ignores client totalAmount and calculates quantity × pricePerKg + flat deliveryCharge.
- AC-033: Order starts pending/unpaid.
- AC-034: tranId is unique for the created checkout.
- AC-035: Operators and admins cannot use the pre-order endpoint as buyers.

### SSLCommerz

- AC-036: Valid SSLCommerz success calls validation before state change.
- AC-037: A mismatched tran_id is not accepted.
- AC-038: A mismatched amount is not accepted.
- AC-039: A valid response saves a VALID payment record.
- AC-040: Valid payment changes order to confirmed/paid.
- AC-041: Valid payment reduces batch availableKg by quantityKg.
- AC-042: Failed gateway response saves FAILED payment and leaves order failed.
- AC-043: Cancelled gateway response saves CANCELLED payment and leaves order failed.
- AC-044: Callback URLs in production use deployed server URLs, not localhost.
- AC-045: Reprocessing the same successful callback does not reduce stock twice.
- AC-046: Reprocessing the same successful callback does not create duplicate VALID records.

### Overselling

- AC-047: Two concurrent validated payments for the final stock use an atomic conditional update.
- AC-048: One concurrent payment consumes the stock when sufficient.
- AC-049: Competing payment that cannot consume stock becomes cancelled/refund_pending.
- AC-050: A competing oversold payment retains a VALID payment record.
- AC-051: availableKg never becomes negative.
- AC-052: Batch with availableKg 0 shows Sold Out and disables order.

### Dashboards and Data Isolation

- AC-053: Buyer order and payment APIs return only the buyer's records.
- AC-054: Operator batch APIs return only the operator's own batches.
- AC-055: Operator overview totals use MongoDB aggregation.
- AC-056: Admin overview totals and chart use MongoDB aggregation.
- AC-057: /dashboard/admin/batches is read-only for the Admin.
- AC-058: Admin can verify and unverify an operator.
- AC-059: Status filters return only matching status values.

### Discovery and Pagination

- AC-060: /batches search is executed by the server.
- AC-061: Category and district filters are sent as server query parameters.
- AC-062: Price and harvest-date sorting are executed by the server.
- AC-063: Search/filter/sort remain in URL parameters after reload.
- AC-064: Changing search/filter/sort resets result page to 1.
- AC-065: Pagination returns 9 batches per page.
- AC-066: API response includes batches, total, page and totalPages.

### UI and Submission

- AC-067: Landing page loads without runtime error.
- AC-068: Reload on public and private routes remains functional.
- AC-069: Unknown route shows the themed Not Found page.
- AC-070: Delete and cancel actions require confirmation.
- AC-071: Browser native alert() is not used.
- AC-072: Live deployment has no CORS, 404 or 504 failure on required routes.
- AC-073: README includes project name, purpose, live URL, credentials, features and packages.
- AC-074: Admin, verified operator and buyer test accounts work on the live site.
- AC-075: Seed data includes open, sold-out, dispatched and delivered batches plus paid orders.

## 9. Final Review Findings

### Critical issues

1. Payment status mappings for fail/cancel are incomplete.
2. Retry and repeated callback behavior is not defined.
3. Refund Pending is defined but no refund lifecycle or external operation is provided.
4. BetterAuth and custom JWT responsibilities should be separated before implementation.
5. Batch ownership on edit/delete and unverified operator behavior should be tested explicitly.

### Unresolved decisions

- Pending order stock reservation
- Fail/cancel paymentStatus
- Retry tranId behavior
- Callback replay protection
- Pending/failed order handling during batch cancellation
- Actual refund process
- BetterAuth-to-JWT integration
- Harvest-date timezone and cut-off
- Canonical district list

### Missing explicit requirements

No mandatory project brief requirement was found missing from the initial analysis. The initial analysis also covers the optional requirements, submission checklist and all four challenge requirements.

### Recommended next phase

Before architecture work, the review should be discussed and unresolved decisions approved or explicitly deferred. The original project brief remains the source of truth, and recommendations in this document are not implementation requirements.
