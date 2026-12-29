# Everybuy API Contract

**Backend contract frozen for web and mobile on 28 December 2026.**

**Source:** Backend controllers, DTOs, services and schema as of 28 December 2026.
**Scope:** Routes and request bodies currently implemented. The cross-tenant suite exercises selected HTTP flows. Places where behaviour is surprising are marked **⚠️**.

---

## 0. What changed since the previous contract

**S-14 staff retirement and tenant-scoped operations**

- Legacy `/staff/*` routes, `StaffGuard`, `OwnerGuard`, the global `staff` table, and `staff_invitations` are retired. Better Auth `organization` (`member` and `invitation`) is the canonical business membership and invitation system.
- Every operational route now uses `/api/v1/businesses/:businessId/...`, requires an active Better Auth membership for that explicit business, and applies the permission listed in this contract. Business routes ignore `session.activeOrganizationId`.
- The operational route families are now `/businesses/:businessId/{products,brands,categories,suppliers,stock,stock-takes,sales,customers,expenses,reports,audit,settings}`.
- Added business-scoped sales cost-repair routes: `GET /businesses/:businessId/sales/missing-costs` and `PATCH /businesses/:businessId/sales/:id/cost-snapshots` (`sale.repair-cost`).
- Added `GET /businesses/:businessId/sales/summary`, `GET /businesses/:businessId/reports/overview`, and `GET /businesses/:businessId/reports/profit`.
- Audit history is business-scoped at `GET /businesses/:businessId/audit`; audit rows are written in the same DB transaction as business lifecycle actions, expense creation, stock additions/adjustments, and stocktake create/finalize/cancel.
- `GET /businesses/:businessId/settings/shop` now returns the settings row `id`; `PATCH` is runtime-validated.

**Earlier changes still in effect**

- `POST /sales` accepts optional `method` (`cash` / `transfer` / `pos`, default `cash`) and `reference`.
- Stock additions require `unitCost`; products carry `costPerPack` (4 decimals) and `updatedAt`.
- Customers now have `address` and `notes`.
- `GET /sales` rows are summary rows (`id`, `reference`, `customer`, `amountPaid`, `balance`, `status`) with `totalPages` and filters (`from`, `to`, `q`, `paymentStatus`, `customerId`).
- `GET /sales/:id` returns the sale row at top level plus `items` and `payments`.
- `GET /customers` rows include `balance`, `lastSaleAt`, and `totalPurchases`.
- Sales have a human-readable `saleNumber` (`SL-0001`).

---

## 1. Base URL and conventions

- Base URL: `http://localhost:3000/api/v1` (global prefix `/api/v1`, `PORT` overrides 3000).
- Auth is cookie-based: every browser request needs `credentials: 'include'`. CORS allows only configured origins.
- JSON fields are `camelCase`. There is **no response envelope**: routes return a row, an array, or an object, depending on the route.
- **Money is a decimal string** (`"1200.00"`). Never use floats. Send at most 2 decimals. Money inputs must be finite, within the column range, and valid for their field (sale prices/payments positive).
- IDs: most entities are UUIDs; **supplier IDs and payment IDs are integers**; Better Auth user IDs and business/organization IDs are text strings.
- Timestamps are ISO 8601 strings. Reports and date filters use **Africa/Lagos** calendar days.
- Enums: sale/stock `unit`: `Bag` | `Half Bag` | `Pack`. `packName`: `Small Pack` | `Twin Pack` | `Jumbo Pack` | `Wipes` | `Pad` | `Tissue`. Payment `method`: `cash` | `transfer` | `pos`. Business roles: `owner` | `admin` | `manager` | `staff`.
- Contracted tenant-scoped rows include `businessId` where the full table row is returned; clients must never send `businessId` in bodies.
- **Rate limiting:** 3 requests/second and 100 requests/minute per client across the API. Exceeding returns `429`. Debounce search inputs.
- Validation: Zod-validated routes return `400` with validation details. Do not depend on the exact error message format.

Treat `saleNumber` as opaque text. The numeric part has at least four digits and may contain gaps.

### Idempotency (`requestId`)

`POST /businesses/:businessId/sales`, `POST /businesses/:businessId/stock/additions`, `POST /businesses/:businessId/stock/adjustments`, `POST /businesses/:businessId/customers/:id/repayments` and `POST /businesses/:businessId/expenses` require a client-generated UUID `requestId`. Generate one per user action, reuse it when retrying the same action, and never reuse it for a different payload (`409`). Keys are scoped by `(businessId, requestId)`, so two businesses may use the same UUID independently.

---

## 2. Authentication and access

Better Auth is mounted at `/api/v1/auth/*`. Use the Better Auth client; do not build a custom JWT flow.

- Email + password sign-up is controlled by `ALLOW_PUBLIC_SIGNUP` (defaults to `false`); when enabled, sign-up creates a global user only and does not grant access to a business. Email verification is required, passwords are 12 to 128 characters, and users are not signed in automatically after verification.
- Better Auth uses the explicit `BETTER_AUTH_URL` base URL. Trusted origins are the configured comma-separated web origins in `FRONTEND_URL`, optional `APP_URL`, and the exact mobile origins `everybuy://`, `everybuy://app`, and `everybuy://reset-password`; wildcard origins are not allowed.
- Signup verification emails are sent through Resend. The auth API returns `403` for a request from an untrusted origin.
- Two-factor (email OTP) enabled. The OTP code is valid for 3 minutes.
- Password reset by email: link expires in 1 hour; all sessions are revoked after a reset.
- Session lasts 7 days (refreshed daily). Auth endpoints are rate-limited (100 per 60 s).

Access levels used below:

- **Public**: no session needed.
- **Authenticated**: valid Better Auth session. No session → `401`.
- **Business member**: active membership for the explicit `:businessId`; malformed business ID → `400`; missing/inactive business or non-member → non-leaking `404`.
- **Permission**: the route's `@RequirePermission(resource, action)` must be granted to the member's business role. A member lacking permission → `403`.

### Organization and business access

Better Auth's Organization plugin is the canonical business, membership, and invitation API. The browser/mobile client should install `organizationClient` from `better-auth/client/plugins`; organization endpoints are mounted below `/api/v1/auth/organization/*`. Public signup still creates a global user only. Creating a business explicitly assigns its creator the business-scoped `owner` role.

Supported business roles are the trimmed, case-sensitive strings `owner`, `admin`, `manager`, and `staff`. Unknown or combined role strings are rejected. The permission matrix is:

| Resource.action                                 | owner | admin | manager | staff |
| ----------------------------------------------- | ----- | ----- | ------- | ----- |
| `organization.update`                           | ✓     | ✓     |         |       |
| `organization.delete`                           | ✓     |       |         |       |
| `member.create` / `update` / `delete`           | ✓     | ✓     |         |       |
| `member.read`                                   | ✓     | ✓     | ✓       |       |
| `invitation.create` / `cancel`                  | ✓     | ✓     |         |       |
| `ownership.transfer`                            | ✓     |       |         |       |
| `product.create` / `update`                     | ✓     | ✓     | ✓       |       |
| `product.read`                                  | ✓     | ✓     | ✓       | ✓     |
| `product.delete`                                | ✓     | ✓     |         |       |
| `catalog.create` / `update`                     | ✓     | ✓     | ✓       |       |
| `catalog.delete`                                | ✓     | ✓     |         |       |
| `catalog.read`                                  | ✓     | ✓     | ✓       | ✓     |
| `stock.read`                                    | ✓     | ✓     | ✓       | ✓     |
| `stock.add` / `adjust`                          | ✓     | ✓     | ✓       |       |
| `stockTake.create`                              | ✓     | ✓     | ✓       |       |
| `stockTake.read` / `count`                      | ✓     | ✓     | ✓       | ✓     |
| `stockTake.finalize` / `cancel`                 | ✓     | ✓     | ✓       |       |
| `sale.create` / `read`                          | ✓     | ✓     | ✓       | ✓     |
| `sale.repair-cost`                              | ✓     | ✓     |         |       |
| `customer.create` / `read` / `repay`            | ✓     | ✓     | ✓       | ✓     |
| `customer.update` / `delete`                    | ✓     | ✓     | ✓       |       |
| `expense.create` / `read` / `update` / `delete` | ✓     | ✓     | ✓       |       |
| `report.read`                                   | ✓     | ✓     | ✓       |       |
| `profitReport.read`                             | ✓     | ✓     |         |       |
| `audit.read`                                    | ✓     | ✓     | ✓       |       |
| `settings.read`                                 | ✓     | ✓     | ✓       |       |
| `settings.update`                               | ✓     | ✓     |         |       |

Exact role matrices are defined in `src/common/auth/permissions.ts`; the table above summarises the endpoint permissions used in this document. Owner can manage the business and transfer ownership. Admins manage staff and managers, business settings, and profit reports, but cannot manage admin/owner roles, transfer ownership, or delete the business. Managers have day-to-day operations, operational reports, audit read, and team-list read. Staff have operational frontline endpoints (catalog/product/stock read, sale create/read, customer create/read/repay, draft stocktake count).

Use the business routes in §4.1 for creation, profile updates, archival and ownership. Direct Organization creation is disabled and hooks block direct updates and deletion. The business API returns `409` for a third owned business, a third owner, self-transfer or a blank or oversized business name (1–120 characters after trimming). Account deletion returns forbidden while the user is the sole owner of an active business. Invitation resend cancels pending invitations for the same recipient, and invitation recipient actions require a verified email. Admins can invite only `staff`/`manager` and cannot change or remove `admin`/`owner`.

The organization record includes currency (`NGN` by default), timezone (`Africa/Lagos` by default), status (`active` by default), and optional receipt footer. These are Better Auth organization fields and do not create a second business settings or membership system.

---

## 3. Health

| Method | Route     | Access | Response                           |
| ------ | --------- | ------ | ---------------------------------- |
| GET    | `/`       | Public | `302` redirect to FRONTEND_URL     |
| GET    | `/health` | Public | `{ "status": "OK" }` (no DB check) |

---

## 4. Me

| Method | Route | Access        | Notes                                                      |
| ------ | ----- | ------------- | ---------------------------------------------------------- |
| GET    | `/me` | Authenticated | Global profile, active memberships, and owned business cap |
| PATCH  | `/me` | Authenticated | Body `{ "name": "string" }`; returns safe profile fields   |

`GET /me` item:

```json
{
  "userId": "string",
  "name": "string",
  "email": "string",
  "businesses": [
    {
      "id": "string",
      "name": "string",
      "slug": "string",
      "logo": null,
      "role": "owner",
      "createdAt": "…"
    }
  ],
  "creationCap": { "ownedCount": 1, "limit": 2, "canCreateBusiness": true }
}
```

`role` exists only inside each business membership. `GET /me` has no global business role.

### 4.1 Businesses and tenant access

| Method | Route                                            | Access                | Notes                                                                                                                         |
| ------ | ------------------------------------------------ | --------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/businesses`                                    | Authenticated         | Active memberships for the current user                                                                                       |
| POST   | `/businesses`                                    | Authenticated         | Body `{ "name": "string" }`; creates an organization, owner membership, default settings, and audit row in one DB transaction |
| PATCH  | `/businesses/:businessId`                        | `organization.update` | Body may contain `name` and/or `logo`                                                                                         |
| POST   | `/businesses/:businessId/owners/:userId/promote` | `ownership.transfer`  | Existing member; capped at two owners per business and two owned businesses per user; writes a business audit row atomically  |
| POST   | `/businesses/:businessId/transfer/:userId`       | `ownership.transfer`  | Transfers control to an existing member, makes the previous owner an admin, and writes a business audit row atomically        |
| DELETE | `/businesses/:businessId`                        | `organization.delete` | Archives the organization (`status: archived`)                                                                                |

Tenant routes validate `:businessId` in the guard and authorize against that exact membership, not `session.activeOrganizationId`. Invalid IDs return `400`; unavailable/non-member businesses return non-leaking `404`; permission failures return `403`. The canonical membership and invitation client remains Better Auth `organizationClient` at `/auth/organization/*`; legacy `/staff/*` routes are retired.

---

## 5. Products

All routes are under an active business membership; the listed permission is required.

| Method | Route                                      | Permission       |
| ------ | ------------------------------------------ | ---------------- |
| GET    | `/businesses/:businessId/products`         | `product.read`   |
| GET    | `/businesses/:businessId/products/options` | `product.read`   |
| GET    | `/businesses/:businessId/products/:id`     | `product.read`   |
| POST   | `/businesses/:businessId/products`         | `product.create` |
| PATCH  | `/businesses/:businessId/products/:id`     | `product.update` |

### Query (list, options and by-id)

| Param        | Type    | Default / rule        |
| ------------ | ------- | --------------------- |
| `page`       | int     | `1`, min 1            |
| `limit`      | int     | `10`, 1 to 100        |
| `active`     | boolean | `true`                |
| `packName`   | enum    | optional              |
| `categoryId` | UUID    | optional              |
| `brandId`    | UUID    | optional              |
| `size`       | string  | optional, exact match |

⚠️ **`active` is parsed with `Boolean(value)`**, so `active=false` is treated as `true`. Only an empty value (`active=`) yields `false`. Treat inactive-product filtering as unreliable until the backend is fixed.

### Product object

```json
{
  "id": "uuid",
  "businessId": "business-id",
  "name": "Kisskids Twin Pack",
  "categoryId": "uuid",
  "brandId": "uuid",
  "packName": "Twin Pack",
  "size": "3",
  "packsPerBag": 4,
  "piecesPerPack": 50,
  "bagPrice": "25000.00",
  "minBagPrice": "23000.00",
  "halfBagPrice": null,
  "minHalfBagPrice": null,
  "retailPrice": "1200.00",
  "minRetailPrice": "1100.00",
  "costPerPack": "5800.0000",
  "stockPacks": 120,
  "active": true,
  "createdAt": "…",
  "updatedAt": "…"
}
```

`size`, `piecesPerPack`, `costPerPack`, and the optional Half Bag pair can be `null`. `costPerPack` has 4 decimals and is maintained by stock additions (weighted average); it is not set via the product API.

### Response shapes ⚠️

- `GET /businesses/:businessId/products` returns a **bare array**. There is **no `total`**, so you cannot compute page counts. Fetch until you get fewer than `limit` rows.
- `GET /businesses/:businessId/products/:id` returns an **array** (empty `[]` if not found or filtered out, never `404`). The same `active`/filter query applies, so an inactive product returns `[]` unless `active` is falsy.
- `POST /businesses/:businessId/products` returns an **array** with the created row; `PATCH` returns the single updated object.
- `GET /businesses/:businessId/products/options` returns `[]` unless at least one of `brandId`, `categoryId`, `packName`, `size` is supplied. Shape:

```json
[
  {
    "packName": "Twin Pack",
    "sizes": ["3", "4"],
    "bagPrice": "25000.00",
    "retailPrice": "1200.00"
  }
]
```

### Create body

```json
{
  "name": "Kisskids Twin Pack",
  "categoryId": "uuid",
  "brandId": "uuid",
  "packName": "Twin Pack",
  "size": "3",
  "packsPerBag": 4,
  "piecesPerPack": 50,
  "bagPrice": "25000.00",
  "minBagPrice": "23000.00",
  "retailPrice": "1200.00",
  "minRetailPrice": "1100.00",
  "active": true
}
```

Required: `name`, `categoryId`, `brandId`, `packName`, `packsPerBag`, `bagPrice`, `minBagPrice`, `retailPrice`, `minRetailPrice`. The DTO excludes `id`, `businessId`, `createdAt`, `stockPacks`. `404` if the category or brand doesn't exist in this business. Optional `halfBagPrice` and `minHalfBagPrice` must be supplied together (or both omitted/null), require an even `packsPerBag`, and minima cannot exceed their defaults. `PATCH` accepts any subset with the same business-scoped validation.

---

## 6. Sales

| Method | Route                                              | Permission         |
| ------ | -------------------------------------------------- | ------------------ |
| POST   | `/businesses/:businessId/sales`                    | `sale.create`      |
| GET    | `/businesses/:businessId/sales`                    | `sale.read`        |
| GET    | `/businesses/:businessId/sales/summary`            | `sale.read`        |
| GET    | `/businesses/:businessId/sales/missing-costs`      | `sale.repair-cost` |
| PATCH  | `/businesses/:businessId/sales/:id/cost-snapshots` | `sale.repair-cost` |
| GET    | `/businesses/:businessId/sales/:id`                | `sale.read`        |

### POST /businesses/:businessId/sales

```json
{
  "requestId": "uuid",
  "customerId": "uuid",
  "amountPaid": "5000.00",
  "method": "transfer",
  "reference": "TRF-88321",
  "items": [
    { "productId": "uuid", "unit": "Pack", "quantity": 2 },
    { "productId": "uuid", "unit": "Bag", "quantity": 1 }
  ]
}
```

| Field               | Type                          | Required | Rule                                                            |
| ------------------- | ----------------------------- | -------- | --------------------------------------------------------------- |
| `requestId`         | UUID                          | Yes      | Idempotency key, scoped by business                             |
| `customerId`        | UUID                          | No       | Required if `amountPaid` is less than the total                 |
| `amountPaid`        | decimal string                | Yes      | `0` to total; max 2 decimals (`"0.00"` allowed for credit sale) |
| `method`            | `cash` \| `transfer` \| `pos` | No       | Default `cash`                                                  |
| `reference`         | string ≤ 200                  | No       | Payment reference (e.g. transfer ID)                            |
| `items`             | array 1 to 100                | Yes      |                                                                 |
| `items[].productId` | UUID                          | Yes      | Active product in this business                                 |
| `items[].unit`      | `Bag` \| `Half Bag` \| `Pack` | Yes      |                                                                 |
| `items[].quantity`  | int 1 to 1,000,000            | Yes      |                                                                 |
| `items[].unitPrice` | decimal string                | No       | Agreed unit price; enforced against the product minimum         |

Rules:

- Prices default from the product (`bagPrice` for Bag, `retailPrice` for Pack, configured Half Bag price for Half Bag). Optional `unitPrice` is validated against the minimum for that unit; the server always computes line and sale totals.
- The same `productId` + `unit` pair may appear only once. Stock is deducted in packs: 1 per Pack, half `packsPerBag` per Half Bag, `packsPerBag` per Bag.
- If `amountPaid` is `0`, `method` must be `cash` and `reference` must be empty (otherwise `400`).
- Everything is atomic; any failure rolls back the whole sale, including stock deductions.
- Retrying the same `requestId` with the same payload returns the original sale with `replayed: true`. A different payload returns `409`.

Response `201`:

```json
{
  "sale": {
    "id": "uuid",
    "businessId": "business-id",
    "saleNumber": "SL-0001",
    "customerId": "uuid|null",
    "itemsTotal": "5000.00",
    "requestId": "uuid",
    "createdBy": "userId",
    "soldAt": "…"
  },
  "items": [
    {
      "id": "uuid",
      "saleId": "uuid",
      "productId": "uuid",
      "productName": "…",
      "unit": "Pack",
      "quantity": 2,
      "costPerPack": "…|null",
      "packsPerUnit": 1,
      "unitPrice": "1000.00",
      "lineTotal": "2000.00"
    }
  ],
  "payment": [
    {
      "id": 1,
      "saleId": "uuid",
      "amount": "5000.00",
      "method": "transfer",
      "reference": "TRF-88321",
      "recordedBy": "userId",
      "requestId": "uuid",
      "paidAt": "…"
    }
  ],
  "updatedProduct": [{ "id": "uuid" }],
  "stockMovement": [
    {
      "id": "uuid",
      "productId": "uuid",
      "type": "Sale",
      "changePacks": -2,
      "saleItemId": "uuid",
      "…": "…"
    }
  ],
  "replayed": false
}
```

`payment` is `[]` when nothing was paid. On a replay, `updatedProduct` only contains `id`.

Errors: `400` (amount exceeds total, no customer for unpaid balance, bad quantities, invalid unit price/minimum), `404` (product/customer not found in business), `409` (inactive product, insufficient stock, `requestId` conflict).

### GET /businesses/:businessId/sales

| Param           | Type                            | Notes                                          |
| --------------- | ------------------------------- | ---------------------------------------------- |
| `page`          | int                             | Default 1                                      |
| `limit`         | int                             | Default 20, max 100                            |
| `from`, `to`    | `YYYY-MM-DD`                    | Lagos calendar dates, inclusive. `to` ≥ `from` |
| `q`             | string ≤ 100                    | Matches sale number or customer name           |
| `paymentStatus` | `PAID` \| `PARTIAL` \| `UNPAID` |                                                |
| `customerId`    | UUID                            |                                                |

```json
{
  "data": [
    {
      "id": "uuid",
      "reference": "SL-0001",
      "createdAt": "…",
      "customer": { "id": "uuid", "name": "Ada" },
      "itemsTotal": "5000.00",
      "amountPaid": "5000.00",
      "balance": "0.00",
      "status": "PAID"
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 42,
  "totalPages": 3
}
```

`customer` is `{ id: null, name: null }` for walk-in sales (left join). All rows and payment aggregates are scoped to the explicit business.

### GET /businesses/:businessId/sales/summary

Query: optional `from`, `to` (`YYYY-MM-DD`). With neither, covers all time.

```json
{
  "salesTotal": "125000.00",
  "salesCount": 18,
  "amountPaid": "110000.00",
  "outstanding": "15000.00"
}
```

### GET /businesses/:businessId/sales/missing-costs

Returns grouped sales/items with null `sale_items.costPerPack`, saved sale identity/date and item quantities/conversion, plus current product cost as a suggestion. Requires `sale.repair-cost` (not available to `manager`/`staff`).

### PATCH /businesses/:businessId/sales/:id/cost-snapshots

Body `{ "items": [{ "saleItemId": "uuid", "costPerPack": "50.0000" }] }`; cost is positive and supports `numeric(14,4)` precision. Locks the sale/items in the business, updates only null snapshots, and returns `{ saleId, repaired, couldNotRepair }`.

### GET /businesses/:businessId/sales/:id

Returns the sale row spread at top level plus items and **all** payments:

```json
{
  "id": "uuid",
  "saleNumber": "SL-0001",
  "customerId": "uuid|null",
  "itemsTotal": "5000.00",
  "requestId": "uuid",
  "createdBy": "userId",
  "soldAt": "…",
  "items": [/* sale item objects, see above */],
  "payments": [/* payment objects, oldest first */]
}
```

`404` if not found in this business. `itemsTotal` is the original sale value, not the outstanding balance. Sum `payments[].amount` for the paid amount. Item names, prices, and pack conversions are snapshots from the time of sale.

---

## 7. Stock

All routes are under an active business membership.

| Method | Route                                         | Permission     |
| ------ | --------------------------------------------- | -------------- |
| POST   | `/businesses/:businessId/stock/additions`     | `stock.add`    |
| POST   | `/businesses/:businessId/stock/adjustments`   | `stock.adjust` |
| GET    | `/businesses/:businessId/stock/movements`     | `stock.read`   |
| GET    | `/businesses/:businessId/stock/movements/:id` | `stock.read`   |

### POST /businesses/:businessId/stock/additions

```json
{
  "requestId": "uuid",
  "productId": "uuid",
  "type": "Receipt",
  "unit": "Bag",
  "quantity": 10,
  "supplierId": 1,
  "unitCost": "21000.00"
}
```

| Field          | Rule                                                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `requestId`    | UUID, required, scoped by business                                                                                          |
| `productId`    | UUID, required, product must be active and in this business                                                                 |
| `type`         | `Opening` or `Receipt` (default `Receipt`)                                                                                  |
| `unit`         | `Bag` or `Pack`                                                                                                             |
| `quantity`     | int 1 to 1,000,000                                                                                                          |
| `supplierId`   | optional positive int; must be an active supplier in this business                                                          |
| **`unitCost`** | **Required.** What you paid **per `unit`** (per Bag if `unit` is Bag, per Pack if Pack). Decimal string > 0, max 2 decimals |

- Stock is stored in packs. Bags are converted with the product's `packsPerBag`.
- The server stores `costPerPack` on the movement and updates the product's weighted-average `costPerPack`.
- `Opening` is only allowed when the product has zero stock and no movement history (`409` otherwise).
- `409` if the product is inactive or the quantity would exceed the supported integer range.

Response (`201`):

```json
{
  "addStock": [
    {
      "id": "uuid",
      "productId": "uuid",
      "type": "Receipt",
      "changePacks": 40,
      "supplierId": 1,
      "costPerPack": "5250.0000",
      "requestId": "uuid",
      "note": null,
      "createdBy": "userId",
      "createdAt": "…"
    }
  ],
  "updateProduct": [{ "id": "uuid", "stockPacks": 160 }],
  "replayed": false
}
```

### POST /businesses/:businessId/stock/adjustments

```json
{
  "requestId": "uuid",
  "productId": "uuid",
  "type": "Adjustment",
  "unit": "Pack",
  "quantity": 2,
  "supplierId": 1,
  "changePack": "Sub",
  "note": "Damaged packs removed"
}
```

`changePack`: `Add` | `Sub`. `note`: required, trimmed, 1 to 500 characters. `type` is optional and defaults to `Adjustment`. A `Sub` larger than current stock returns `409`. Increasing stock requires a known `costPerPack` (`409` otherwise). Response shape is the same as additions (`addStock`, `updateProduct`, `replayed`).

### GET /businesses/:businessId/stock/movements

Query: `page` (default 1), `limit` (default 20, max 100).

```json
{
  "data": [/* movement objects, newest first */],
  "page": 1,
  "limit": 20,
  "total": 300
}
```

(No `totalPages` here; compute `Math.ceil(total / limit)`.) Movement `type`: `Opening` | `Receipt` | `Sale` | `Adjustment`. `changePacks` is positive for additions and negative for sales/subtractions. `GET /businesses/:businessId/stock/movements/:id` returns one movement object or `404`.

### Stock takes

All routes use the explicit business path and active Better Auth membership.

| Method | Route                                                         | Permission           |
| ------ | ------------------------------------------------------------- | -------------------- |
| POST   | `/businesses/:businessId/stock-takes`                         | `stockTake.create`   |
| GET    | `/businesses/:businessId/stock-takes`                         | `stockTake.read`     |
| GET    | `/businesses/:businessId/stock-takes/:id`                     | `stockTake.read`     |
| PATCH  | `/businesses/:businessId/stock-takes/:id/items/:itemId/count` | `stockTake.count`    |
| POST   | `/businesses/:businessId/stock-takes/:id/finalize`            | `stockTake.finalize` |
| POST   | `/businesses/:businessId/stock-takes/:id/cancel`              | `stockTake.cancel`   |

Create body: `{ "name": "Cycle count" }`. Count body: `{ "countedPacks": 12 }`. Reads and writes filter by `businessId`; records outside the selected business return `404`. Stocktake create/finalize/cancel write audit rows in the same transaction.

---

## 8. Customers

All routes are business-scoped.

| Method | Route                                              | Permission        | Notes                                       |
| ------ | -------------------------------------------------- | ----------------- | ------------------------------------------- |
| POST   | `/businesses/:businessId/customers`                | `customer.create` | Returns an **array** with the created row   |
| GET    | `/businesses/:businessId/customers`                | `customer.read`   | List with balances                          |
| GET    | `/businesses/:businessId/customers/:id`            | `customer.read`   | ⚠️ Returns an **array** (`[]` if not found) |
| PATCH  | `/businesses/:businessId/customers/update/:id`     | `customer.update` | Returns an **array** with the updated row   |
| GET    | `/businesses/:businessId/customers/:id/statement`  | `customer.read`   | Statement                                   |
| POST   | `/businesses/:businessId/customers/:id/repayments` | `customer.repay`  | Record repayment                            |

Create body:

```json
{
  "name": "Ada",
  "phone": "08012345678",
  "address": "…",
  "notes": "…",
  "active": true
}
```

Only `name` is required; `phone`, `address`, `notes` are nullable. Names are unique within the business (`409` duplicate). `PATCH` accepts any subset.

`GET /businesses/:businessId/customers` item:

```json
{
  "id": "uuid",
  "name": "Ada",
  "phone": "…",
  "address": "…",
  "notes": "…",
  "active": true,
  "createdAt": "…",
  "updatedAt": "…",
  "balance": "15000.00",
  "lastSaleAt": "…|null",
  "totalPurchases": "125000.00"
}
```

Not paginated; newest first. `balance` is the total outstanding across all their sales.

### POST /businesses/:businessId/customers/:id/repayments

```json
{ "requestId": "uuid", "saleId": "uuid", "amount": "500.00" }
```

`amount` > 0, max 2 decimals. One repayment applies to one sale belonging to this customer in this business; it cannot exceed that sale's balance. There is no `method`/`reference` field here, so repayments are recorded as `cash`. Response:

```json
{
  "payment": {
    "id": 7,
    "saleId": "uuid",
    "amount": "500.00",
    "method": "cash",
    "reference": null,
    "recordedBy": "userId",
    "requestId": "uuid",
    "paidAt": "…"
  },
  "saleId": "uuid",
  "totalAmount": "5000.00",
  "paidAmount": "3500.00",
  "balanceDue": "1500.00"
}
```

Errors: `404` customer/sale not found for this business; `409` no outstanding balance or `requestId` conflict; `400` amount exceeds balance. Retrying the same repayment `requestId` with the same payload returns the original payment; keys are per business.

### GET /businesses/:businessId/customers/:id/statement

```json
{
  "customer": {/* customer row */},
  "totals": { "salesTotal": "…", "moneyReceived": "…", "outstandingDebt": "…" },
  "sales": [
    {
      "id": "uuid",
      "soldAt": "…",
      "totalAmount": "5000.00",
      "paidAmount": "3500.00",
      "balanceDue": "1500.00",
      "paymentStatus": "PART_PAID",
      "items": [/* sale items */],
      "payments": [/* payments, oldest first */]
    }
  ]
}
```

⚠️ **Status naming is inconsistent:** the statement uses `UNPAID` | `PART_PAID` | `PAID`, while `GET /sales` uses `UNPAID` | `PARTIAL` | `PAID`. Map both in the UI. `404` if the customer doesn't exist in this business.

---

## 9. Categories

Routes: `/businesses/:businessId/categories`.

| Method | Route                                    | Permission       |
| ------ | ---------------------------------------- | ---------------- |
| POST   | `/businesses/:businessId/categories`     | `catalog.create` |
| GET    | `/businesses/:businessId/categories`     | `catalog.read`   |
| GET    | `/businesses/:businessId/categories/:id` | `catalog.read`   |
| PATCH  | `/businesses/:businessId/categories/:id` | `catalog.update` |
| DELETE | `/businesses/:businessId/categories/:id` | `catalog.delete` |

Body: `{ "name": "Diapers", "active": true }` (only `name` required; `PATCH` accepts any subset). Object: `{ "id": "uuid", "name": "…", "active": true }`. Names are unique within the business (`409` duplicate); identical names in different businesses are allowed.

⚠️ Create, update and `GET /:id` return **arrays**. `GET /:id` returns `[]` instead of `404`. `DELETE` returns an unreliable driver result, not a useful body; it will fail (`500`) if products still reference the category, so prefer `PATCH { active: false }`.

## 10. Brands

Use GET and POST on `/businesses/:businessId/brands` and GET, PATCH and DELETE on `/businesses/:businessId/brands/:id` with the same catalog permissions and shapes as categories (`catalog.create`/`read`/`update`/`delete`). Brand names are unique within the business; identical names in different businesses are allowed. Same array-return and delete caveats. Prefer `PATCH { active: false }` to deleting.

## 11. Suppliers

| Method | Route                                          | Permission       |
| ------ | ---------------------------------------------- | ---------------- |
| POST   | `/businesses/:businessId/suppliers/add`        | `catalog.create` |
| GET    | `/businesses/:businessId/suppliers`            | `catalog.read`   |
| GET    | `/businesses/:businessId/suppliers/:id`        | `catalog.read`   |
| PATCH  | `/businesses/:businessId/suppliers/update/:id` | `catalog.update` |

Body: `{ "name": "…", "phone": "…", "active": true }` (only `name` required; `PATCH` all optional). **IDs are integers.** Names are unique within the business. Create, update and `GET /:id` return arrays. List is not paginated.

---

## 12. Organization members and invitations

Configure Better Auth with the API origin and the full auth prefix. Share the server's access control statements and roles when using client-side permission helpers.

```ts
import { createAuthClient } from 'better-auth/client';
import { organizationClient } from 'better-auth/client/plugins';

const auth = createAuthClient({
  baseURL: 'https://api.example.org',
  basePath: '/api/v1/auth',
  plugins: [organizationClient()],
});
```

Paths below are relative to `/api/v1/auth/organization`. Pass the selected business ID as `organizationId` for team operations. GET parameters go in the query string. POST parameters go in JSON.

| Method | Path                                                             | Parameters                                           |
| ------ | ---------------------------------------------------------------- | ---------------------------------------------------- |
| GET    | `/list`, `/list-user-invitations`                                | Current session                                      |
| GET    | `/list-members`, `/list-invitations`                             | `organizationId`                                     |
| GET    | `/get-invitation`                                                | `id`                                                 |
| POST   | `/set-active`                                                    | `organizationId` (optional UI selection)             |
| POST   | `/invite-member`                                                 | `organizationId`, `email`, `role`, optional `resend` |
| POST   | `/accept-invitation`, `/reject-invitation`, `/cancel-invitation` | `invitationId`                                       |
| POST   | `/update-member-role`                                            | `organizationId`, `memberId`, `role`                 |
| POST   | `/remove-member`                                                 | `organizationId`, `memberIdOrEmail`                  |

Invitation and membership hooks reject owner assignments. Use the ownership endpoints with a user ID, distinct from a membership ID. Refresh `GET /me` after accepting an invitation or changing ownership.

Use Better Auth `organizationClient` against `/auth/organization/*` for member listing, invitations, acceptance, role changes, and cancellation. There are no custom `/staff/*` membership routes. Admins may invite only `staff` and `manager`, and cannot change or remove `admin` or `owner` members. Owner promotion is capped at two owners per organization and two owned organizations per user. Account deletion remains blocked for sole owners. The legacy `staff` and `staff_invitations` tables and enums were dropped in `0008_retire_legacy_staff_schema.sql`.

---

## 13. Expenses

All routes require the matching active business membership and permission.

| Method | Route                              | Permission       |
| ------ | ---------------------------------- | ---------------- |
| GET    | `/businesses/:businessId/expenses` | `expense.read`   |
| POST   | `/businesses/:businessId/expenses` | `expense.create` |

```json
{
  "requestId": "uuid",
  "title": "Generator fuel",
  "category": "Utilities",
  "amount": "7500.00",
  "notes": "optional, ≤ 500 chars",
  "spentAt": "2026-10-28T09:30:00+01:00"
}
```

`title` 1 to 120, `category` 1 to 80 (free text), `amount` > 0 with max 2 decimals, `spentAt` optional ISO datetime **with offset** (defaults to now). Response is the expense row:

```json
{
  "id": "uuid",
  "requestId": "uuid",
  "title": "…",
  "category": "…",
  "amount": "7500.00",
  "notes": "…|null",
  "spentAt": "…",
  "recordedBy": "userId",
  "createdAt": "…"
}
```

`GET /businesses/:businessId/expenses` returns the business's expenses, newest `spentAt` first, not paginated. Retrying the same `requestId` with matching payload returns the original expense; a different payload returns `409`. Expense creation and its audit row are written atomically.

---

## 14. Audit

`GET /businesses/:businessId/audit` (`audit.read`: owner/admin/manager): all entries for the business, newest first, not paginated.

```json
[
  {
    "actor": "Ada Obi",
    "action": "CREATE",
    "entity": "expense",
    "entityId": "uuid",
    "at": "…",
    "detail": { "title": "…", "amount": "7500.00" }
  }
]
```

`actor` falls back to the actor ID, then `"Unknown"`. Audit rows are written transactionally for business lifecycle changes, expense creation, stock additions/adjustments, and stocktake create/finalize/cancel.

---

## 15. Settings

| Method | Route                                       | Permission        |
| ------ | ------------------------------------------- | ----------------- |
| GET    | `/businesses/:businessId/settings/shop`     | `settings.read`   |
| PATCH  | `/businesses/:businessId/settings/shop/:id` | `settings.update` |

```json
{
  "name": "…",
  "address": "…",
  "phone": "…",
  "currency": "NGN",
  "timezone": "Africa/Lagos",
  "receiptFooter": "…"
}
```

`GET` returns `{ id, name, address, phone, currency, timezone, weeklyReportEnabled, receiptFooter }`. `PATCH` validates the body (all fields optional, trimmed string limits; nullable address/phone/receiptFooter) and returns the full updated row. `404` if no settings row exists for this business or the `:id` does not belong to this business; malformed UUID returns `400`.

### Weekly owner summaries

Only an owner may include `weeklyReportEnabled` (boolean, default `true`) in the shop PATCH. An admin including that field receives `403` even if the value is unchanged. Omit it for other edits. Setting it to `false` turns off summaries for every owner of that business. The change is audited.

#### Internal scheduler

`POST /api/v1/internal/jobs/weekly-business-reports` is for trusted runners only. Keep `CRON_JOB_SECRET` out of web and mobile builds. Send it in `X-Cron-Secret` over HTTPS. Missing, blank or incorrect credentials return `401`. Use `Content-Type: application/json`. An invalid body, unknown key or non-Monday date returns `400`.

```json
{ "dryRun": true, "weekStart": "2026-12-21", "businessId": "example-shop" }
```

All fields are optional. Omitting the business selects all active, opted-in businesses. Omitting the date selects the previous completed local Monday–Sunday week. An incomplete week is ignored. An empty object requests delivery when enabled. A dry run works even with delivery disabled, computes previews independently of delivery history and never writes or sends. The local equivalent is `bun weekly:preview [YYYY-MM-DD [businessId]]`.

HTTP `200` returns `{ disabled, sent, failed, skipped, wouldSend }` with a boolean and four counts. Check `failed` even on success. A failed business lookup or report can increment this count alongside individual failures. Ineligible businesses and users are omitted. Preview counts contain no addresses or financial details.

Apply migration `0010` before rollout. Configure `RESEND_API_KEY` and set `WEEKLY_REPORT_EMAILS_ENABLED=true` for delivery. Choose a trigger.

- For the built-in timer set `WEEKLY_REPORT_SCHEDULER_ENABLED=true`. Startup and quarter-hour checks pick up the latest completed week from Monday 08:00 in each shop's timezone, falling back to the organization timezone then Africa/Lagos. Use a valid IANA zone. Invalid zones fail in isolation.
- For external scheduling leave the timer off, configure `CRON_JOB_SECRET` and POST at the desired time, for example Monday 07:00 UTC for Lagos. Repeat for retries. Use an explicit Monday to backfill older weeks.

Only verified owners receive separate messages per business. Weeks without sales, payments or expenses are recorded as skipped unless `WEEKLY_REPORT_SEND_DORMANT=true`. All three flags default to false. Failed sends are eligible after five minutes and interrupted claims after 30 minutes, up to three attempts within 12 hours of the first claim. Reconcile older unresolved records with the provider before any manual intervention.

Sales use `sold_at`, payments use `paid_at`, and expenses use `spent_at`. Checkout payments are identified by the existing deterministic request ID. Other payments count as repayments. New credit is the amount still owed at week end on that week's customer sales. Current debt includes all customer sales at generation time. Missing historical pack costs suppress gross profit, margin and net profit. The schema has no sale void/refund status or product reorder threshold. No existing Reports response changes.

---

## 16. Reports

All routes are business-scoped.

| Method | Route                                                   | Permission                             |
| ------ | ------------------------------------------------------- | -------------------------------------- |
| GET    | `/businesses/:businessId/reports/overview`              | `report.read`                          |
| GET    | `/businesses/:businessId/reports/monthly?month=YYYY-MM` | `report.read`                          |
| GET    | `/businesses/:businessId/reports/profit?month=YYYY-MM`  | `profitReport.read` (owner/admin only) |

### GET /businesses/:businessId/reports/overview (dashboard)

```json
{
  "salesToday": { "count": 12, "total": "84000.00" },
  "paymentsReceived": "70000.00",
  "customerBalances": "152000.00",
  "lowStock": [{ "productId": "uuid", "name": "…", "packsAvailable": 4 }],
  "recentSales": [
    {
      "id": "uuid",
      "reference": "SL-0012",
      "soldAt": "…",
      "customer": { "id": "uuid", "name": "Ada" },
      "itemsTotal": "5000.00",
      "amountPaid": "5000.00",
      "balance": "0.00"
    }
  ]
}
```

"Today" is the Lagos calendar day. `paymentsReceived` includes repayments on older sales. `lowStock` = active products with 10 packs or fewer (fixed threshold). `recentSales` = last 5; `customer` is `null` for walk-ins. `customerBalances` is total debt across all customer sales. All queries, joins, and subqueries are scoped to the explicit business.

### GET /businesses/:businessId/reports/monthly?month=YYYY-MM

```json
{
  "month": "2026-10",
  "timezone": "Africa/Lagos",
  "salesTotal": "…",
  "moneyReceived": "…",
  "outstandingDebtAtMonthEnd": "…",
  "productsSold": [
    {
      "productId": "uuid",
      "productName": "…",
      "bagsSold": 3,
      "retailPacksSold": 12,
      "totalPacksSold": 24
    }
  ],
  "closingStock": [
    { "productId": "uuid", "productName": "…", "closingPacks": 40 }
  ]
}
```

`400` for a malformed `month`. Closing stock is computed from movement history for this business.

### GET /businesses/:businessId/reports/profit?month=YYYY-MM

```json
{
  "revenue": "…",
  "cogs": "…",
  "grossProfit": "…",
  "expenses": "…",
  "netProfit": "…",
  "missingCostCount": 0,
  "missingCostSales": []
}
```

Values are decimal strings and may be negative. If any sale item in the month has no recorded cost, profit-dependent fields are `null` and `missingCostCount`/`missingCostSales` identify the affected records; expenses remain reported. Use `GET /businesses/:businessId/sales/missing-costs` and `PATCH /businesses/:businessId/sales/:id/cost-snapshots` to repair snapshots. Profit reports require `profitReport.read` (owner/admin only). The month window uses the Lagos (UTC+1) offset.

---

## 17. Common errors

| Status | Meaning                                                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `400`  | Invalid body/query/UUID/business ID, bad money value, rule violation (e.g. overpayment)                                                       |
| `401`  | No valid session                                                                                                                              |
| `403`  | Business role lacks the required permission                                                                                                   |
| `404`  | Resource not found in this business, or non-member/inactive business (non-leaking)                                                            |
| `409`  | Ownership cap, invalid business name, self-transfer, idempotency conflict, insufficient stock, inactive resource, balance/duplicate conflicts |
| `429`  | Rate limit exceeded                                                                                                                           |
| `500`  | Unexpected server error                                                                                                                       |
| `503`  | Email delivery unavailable (auth/invitation email)                                                                                            |

---

## 18. Frontend integration checklist

1. Always `credentials: 'include'`; handle `401` by sending the user to sign-in, `403` by showing "no permission", and non-leaking `404` for businesses the user does not belong to.
2. Always address operational endpoints through `/api/v1/businesses/:businessId/...` using an explicit selected business ID from `GET /me`.
3. Generate `requestId = crypto.randomUUID()` when the user opens a form or taps submit, keep it across retries, and create a new one after success.
4. Treat money as strings. Use a decimal library or integer kobo for any math.
5. Send optional `unitPrice` only when negotiating a price; omit it to use configured defaults. Do send `unitCost` on stock additions.
6. Unwrap arrays where noted: `/customers/:id`, `/suppliers/:id`, `/brands/:id`, `/categories/:id`, `/products/:id`, and create/update responses for customers, suppliers, brands, categories, products.
7. Normalise payment statuses (`PARTIAL` vs `PART_PAID`) in one helper.
8. Keep search inputs debounced (3 req/s limit).
9. Drive UI visibility from the business `role` and `src/common/auth/permissions.ts` matrix: profit reports and cost repair are owner/admin; settings update is owner/admin; staff are read-only for catalog/product/stock and cannot access expenses/reports/audit/settings.

---

## Historical acquisition cost repair (implemented 2026-11-02; routes updated in S-14)

- `GET /api/v1/businesses/:businessId/sales/missing-costs` (`sale.repair-cost`) returns grouped sales/items with null `sale_items.costPerPack`, saved sale identity/date and item quantities/conversion, plus current product cost as a suggestion.
- `PATCH /api/v1/businesses/:businessId/sales/:id/cost-snapshots` (`sale.repair-cost`) accepts `{ items: [{ saleItemId, costPerPack }] }`; cost is positive and supports the `numeric(14,4)` precision. It locks the sale/items, updates only null snapshots, and returns `repaired` and `couldNotRepair`.
- `GET /api/v1/businesses/:businessId/reports/profit?month=YYYY-MM` returns figures when complete; otherwise profit-dependent figures are null and `missingCostCount`/`missingCostSales` identify the affected records. Expenses remain reported. Current product costs are never used as historical fallbacks.

## Negotiated sale pricing and Half Bag (implemented 2026-11-03)

Product writes accept `minRetailPrice`, `halfBagPrice`, `minHalfBagPrice`, and `minBagPrice` alongside existing defaults. Half Bag is optional and both Half Bag fields must be configured together. A Half Bag configuration requires even `packsPerBag`. Existing rows receive current Pack and Full Bag default prices as initial minimums; Half Bag remains unavailable.

Sale items accept optional `unitPrice` decimal strings. The backend enforces the unit minimum and computes sale totals from the agreed unit price, persisting that value on the sale item. Omitted `unitPrice` uses the current configured default. Supported units are `Pack`, `Half Bag`, and `Bag`; conversion deducts respectively 1, half `packsPerBag`, and `packsPerBag` stock packs per unit. Apply the journal through `0009` before starting the server.
