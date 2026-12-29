import { apiFetch } from './client';
import type { Me } from '../../types/me';

export async function fetchMe(): Promise<Me> {
  const profile = await apiFetch<Me>('/api/v1/me');
  if (!profile?.userId || !Array.isArray(profile.businesses) || !profile.creationCap)
    throw new Error('Incomplete account profile.');
  return profile;
}

export async function createBusiness(name: string) {
  const result = await apiFetch<{ id: string }>('/api/v1/businesses', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim() }),
  });
  if (!result?.id) throw new Error('Missing business ID.');
  return result.id;
}

export async function updateMyName(name: string): Promise<void> {
  await apiFetch('/api/v1/me', { method: 'PATCH', body: JSON.stringify({ name }) });
}
