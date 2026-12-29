import { businessFetch } from './client';
import type {
  CreateSaleInput,
  CreateSaleResult,
  SaleDetail,
  SalesFilters,
  SalesPage,
  SalesSummary,
  MissingCostSale,
  RepairSaleCostsResult,
} from '../../types/sale';

/**
 * Fetch one page of sales from GET /api/v1/businesses/:businessId/sales (business permission guard).
 * Supports date range (`from`/`to`, Lagos calendar dates), free-text search
 * (`q`, matches sale number or customer name), payment status and customer.
 * Rows include `id`, so list → detail links are possible.
 */
export async function fetchSales(
  businessId: string,
  filters: SalesFilters = {},
): Promise<SalesPage> {
  const query = new URLSearchParams();
  if (filters.page !== undefined) query.set('page', String(filters.page));
  if (filters.limit !== undefined) query.set('limit', String(filters.limit));
  if (filters.from) query.set('from', filters.from);
  if (filters.to) query.set('to', filters.to);
  if (filters.q) query.set('q', filters.q);
  if (filters.paymentStatus) query.set('paymentStatus', filters.paymentStatus);
  if (filters.customerId) query.set('customerId', filters.customerId);

  const qs = query.toString();
  return businessFetch<SalesPage>(businessId, `/api/v1/sales${qs ? `?${qs}` : ''}`);
}

/**
 * Fetch totals for a date range from GET /api/v1/businesses/:businessId/sales/summary (business permission guard).
 * Both dates are optional; omit them for all-time totals.
 */
export async function fetchSalesSummary(
  businessId: string,
  from?: string,
  to?: string,
): Promise<SalesSummary> {
  const query = new URLSearchParams();
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  const qs = query.toString();
  return businessFetch<SalesSummary>(businessId, `/api/v1/sales/summary${qs ? `?${qs}` : ''}`);
}

/**
 * Fetch one sale with its item snapshots and every payment
 * (GET /api/v1/businesses/:businessId/sales/:id, business permission guard).
 * The sale row is spread at the top level; `payments` is ordered by `paidAt`.
 */
export async function fetchSale(businessId: string, id: string): Promise<SaleDetail> {
  return businessFetch<SaleDetail>(businessId, `/api/v1/sales/${encodeURIComponent(id)}`);
}

export async function fetchSalesWithMissingCosts(businessId: string): Promise<MissingCostSale[]> {
  return businessFetch<MissingCostSale[]>(businessId, '/api/v1/sales/missing-costs');
}

export async function repairSaleCostSnapshots(
  businessId: string,
  id: string,
  items: Array<{ saleItemId: string; costPerPack: string }>,
): Promise<RepairSaleCostsResult> {
  return businessFetch<RepairSaleCostsResult>(
    businessId,
    `/api/v1/sales/${encodeURIComponent(id)}/cost-snapshots`,
    {
      method: 'PATCH',
      body: JSON.stringify({ items }),
    },
  );
}

/**
 * Record a sale via POST /api/v1/businesses/:businessId/sales.
 * Guarded by business permission guard (staff and owner).
 * `requestId` must be a fresh UUID per logical submission; the backend replays
 * the original result if the same requestId is retried with the same payload,
 * and rejects (409) a reused requestId with a different payload.
 *
 * Prices are not sent — the backend prices each line from the product row.
 */
export async function createSale(
  businessId: string,
  input: CreateSaleInput,
): Promise<CreateSaleResult> {
  return await businessFetch<CreateSaleResult>(businessId, '/api/v1/sales', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
