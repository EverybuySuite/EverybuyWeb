import { apiFetch } from './client';
export async function promoteBusinessOwner(businessId: string, userId: string) {
  return apiFetch(
    `/api/v1/businesses/${encodeURIComponent(businessId)}/owners/${encodeURIComponent(userId)}/promote`,
    { method: 'POST' },
  );
}
export async function transferBusinessOwnership(businessId: string, userId: string) {
  return apiFetch(
    `/api/v1/businesses/${encodeURIComponent(businessId)}/transfer/${encodeURIComponent(userId)}`,
    { method: 'POST' },
  );
}
export async function closeBusiness(businessId: string) {
  return apiFetch(`/api/v1/businesses/${encodeURIComponent(businessId)}`, { method: 'DELETE' });
}
