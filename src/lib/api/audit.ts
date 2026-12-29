import { businessFetch } from './client';
import type { AuditEntry } from '../../types/audit';

/**
 * Fetch the audit log (`GET /api/v1/businesses/:businessId/audit`, business permission guard).
 * Newest first, not paginated. Includes business lifecycle, expense and stock events.
 */
export async function fetchAuditLog(businessId: string): Promise<AuditEntry[]> {
  const result = await businessFetch<AuditEntry[]>(businessId, '/api/v1/audit');
  return Array.isArray(result) ? result : [];
}
