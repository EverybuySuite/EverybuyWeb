import { businessFetch } from './client';
import type { DailyOverview, MonthlyReport, ProfitReport } from '../../types/report';

/**
 * Fetch today's dashboard snapshot from GET /api/v1/businesses/:businessId/reports/overview.
 * "Today" is the Africa/Lagos calendar day. Low stock uses a fixed threshold
 * of 10 packs; only the five most recent sales are returned.
 */
export async function fetchDailyOverview(businessId: string): Promise<DailyOverview> {
  return businessFetch<DailyOverview>(businessId, '/api/v1/reports/overview');
}

/**
 * Fetch the monthly shop report from GET /api/v1/businesses/:businessId/reports/monthly.
 * `month` must match YYYY-MM. The backend computes sales, payments, debt,
 * product sales, and closing stock for that Africa/Lagos calendar month.
 */
export async function fetchMonthlyReport(
  businessId: string,
  month: string,
): Promise<MonthlyReport> {
  const query = new URLSearchParams({ month });
  return businessFetch<MonthlyReport>(businessId, `/api/v1/reports/monthly?${query.toString()}`);
}

/**
 * Fetch revenue, COGS, expenses and profit for a month from
 * GET /api/v1/businesses/:businessId/reports/profit?month=YYYY-MM.
 * Incomplete cost snapshots produce null profit fields and missing-cost details.
 */
export async function fetchProfitReport(businessId: string, month: string): Promise<ProfitReport> {
  const query = new URLSearchParams({ month });
  return businessFetch<ProfitReport>(businessId, `/api/v1/reports/profit?${query.toString()}`);
}
