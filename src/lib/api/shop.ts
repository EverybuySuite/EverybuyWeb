import { businessFetch } from './client';
import type { ShopSettings, UpdateShopSettingsInput } from '../../types/shop';

/**
 * Read the shop settings row (`GET /api/v1/businesses/:businessId/settings/shop`, business permission guard).
 * Returns `null` when no row exists (backend 404).
 */
export async function fetchShopSettings(businessId: string): Promise<ShopSettings | null> {
  try {
    return await businessFetch<ShopSettings>(businessId, '/api/v1/settings/shop');
  } catch (error) {
    if (
      typeof error === 'object' &&
      error &&
      'status' in error &&
      (error as { status: number }).status === 404
    ) {
      return null;
    }
    throw error;
  }
}

/**
 * Update the shop settings row (`PATCH /api/v1/businesses/:businessId/settings/shop/:id`, business permission guard).
 * The backend validates the patch body at runtime.
 */
export async function updateShopSettings(
  businessId: string,
  id: string,
  input: UpdateShopSettingsInput,
): Promise<ShopSettings> {
  return businessFetch<ShopSettings>(
    businessId,
    `/api/v1/settings/shop/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
}
