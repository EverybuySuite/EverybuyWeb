import { businessFetch } from './client';
import type {
  Customer,
  CustomerListItem,
  CreateCustomerInput,
  CustomerStatement,
  RecordRepaymentInput,
  RecordRepaymentResult,
  UpdateCustomerInput,
} from '../../types/customer';

/**
 * Fetch all customers from GET /api/v1/businesses/:businessId/customers
 * Guarded by business permission guard. The backend returns the full list (no pagination),
 * newest first, including each customer's outstanding `balance`,
 * `lastSaleAt` and `totalPurchases` (numeric strings).
 */
export async function fetchCustomers(businessId: string): Promise<CustomerListItem[]> {
  const result = await businessFetch<CustomerListItem[]>(businessId, '/api/v1/customers');
  return Array.isArray(result) ? result : [];
}

/**
 * Fetch one customer from GET /api/v1/businesses/:businessId/customers/:id
 * The backend returns a `.where()` array, so an unknown id yields [].
 */
export async function fetchCustomer(businessId: string, id: string): Promise<Customer | null> {
  const result = await businessFetch<Customer[]>(
    businessId,
    `/api/v1/customers/${encodeURIComponent(id)}`,
  );
  return Array.isArray(result) ? (result[0] ?? null) : null;
}

/**
 * Create a customer via POST /api/v1/businesses/:businessId/customers
 * Guarded by business permission guard. Only `name` is required by the backend.
 */
export async function createCustomer(
  businessId: string,
  input: CreateCustomerInput,
): Promise<Customer[]> {
  // The backend returns the drizzle .returning() array.
  const result = await businessFetch<Customer[]>(businessId, '/api/v1/customers', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return Array.isArray(result) ? result : [];
}

/**
 * Update a customer via PATCH /api/v1/businesses/:businessId/customers/update/:id
 * The backend returns the drizzle `.returning()` array.
 */
export async function updateCustomer(
  businessId: string,
  id: string,
  input: UpdateCustomerInput,
): Promise<Customer | null> {
  const result = await businessFetch<Customer[]>(
    businessId,
    `/api/v1/customers/update/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
  return Array.isArray(result) ? (result[0] ?? null) : null;
}

/**
 * Fetch a customer's statement from GET /api/v1/businesses/:businessId/customers/:id/statement
 * The backend computes each sale's paid amount, balance, status, and the
 * customer-level totals inside one repeatable-read transaction.
 */
export async function fetchCustomerStatement(
  businessId: string,
  id: string,
): Promise<CustomerStatement> {
  return businessFetch<CustomerStatement>(
    businessId,
    `/api/v1/customers/${encodeURIComponent(id)}/statement`,
  );
}

/**
 * Record a repayment via POST /api/v1/businesses/:businessId/customers/:id/repayments
 * Guarded by business permission guard. The backend rejects overpayments and repaid sales
 * and replays a previous identical `requestId` instead of double-charging.
 */
export async function recordRepayment(
  businessId: string,
  customerId: string,
  input: RecordRepaymentInput,
): Promise<RecordRepaymentResult> {
  return businessFetch<RecordRepaymentResult>(
    businessId,
    `/api/v1/customers/${encodeURIComponent(customerId)}/repayments`,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
}
