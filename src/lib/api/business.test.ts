import { afterEach, expect, test } from 'bun:test';
import { businessFetch, apiFetch } from './client';
import { queryClient } from '../queryClient';
import { clearBusinessCache } from '../businessCache';
import { fetchAllStockMovements } from './stock';
const originalFetch = globalThis.fetch;
afterEach(async () => {
  await clearBusinessCache();
  queryClient.clear();
  globalThis.fetch = originalFetch;
});
const json = (data: unknown) =>
  new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } });
test('identical resource paths have distinct business keys and encoded prefixes', async () => {
  const paths: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    paths.push(String(input));
    return json({ business: String(input).includes('/A/') ? 'A' : 'B' });
  }) as unknown as typeof fetch;
  await expect(businessFetch('A', '/api/v1/products')).resolves.toEqual({ business: 'A' });
  await expect(businessFetch('B', '/api/v1/products')).resolves.toEqual({ business: 'B' });
  expect(queryClient.getQueryData(['business', 'A', '/api/v1/products'])).toEqual({
    business: 'A',
  });
  expect(queryClient.getQueryData(['business', 'B', '/api/v1/products'])).toEqual({
    business: 'B',
  });
  await businessFetch('a/b', '/api/v1/products');
  expect(paths[2]).toContain('/businesses/a%2Fb/products');
});
test('missing selection and global paths never enter business routing', async () => {
  let calls = 0;
  globalThis.fetch = (async () => {
    calls++;
    return json({});
  }) as unknown as typeof fetch;
  await expect(businessFetch('', '/api/v1/products')).rejects.toThrow('Select a business');
  await expect(businessFetch('A', '/api/v1/auth/get-session')).rejects.toThrow('Invalid business');
  await expect(businessFetch('A', '/api/v1/me')).rejects.toThrow('Invalid business');
  expect(calls).toBe(0);
  await apiFetch('/api/v1/me');
  expect(calls).toBe(1);
});
test('switch aborts delayed reads, evicts A and cannot repopulate A after B loads', async () => {
  let release!: (value: Response) => void;
  let signal: AbortSignal | null | undefined;
  globalThis.fetch = ((_input: RequestInfo | URL, options?: RequestInit) => {
    signal = options?.signal;
    return new Promise<Response>((resolve) => {
      release = resolve;
    });
  }) as unknown as typeof fetch;
  const old = businessFetch('A', '/api/v1/products').catch(() => 'cancelled');
  await clearBusinessCache();
  expect(signal?.aborted).toBe(true);
  globalThis.fetch = (async () => json(['B product'])) as unknown as typeof fetch;
  await expect(businessFetch('B', '/api/v1/products')).resolves.toEqual(['B product']);
  release(json(['A product']));
  expect(await old).toBe('cancelled');
  expect(queryClient.getQueryData(['business', 'A', '/api/v1/products'])).toBeUndefined();
  expect(queryClient.getQueryData(['business', 'B', '/api/v1/products'])).toEqual(['B product']);
});
test('switch aborts writes and rejects late successful responses', async () => {
  let release!: (value: Response) => void;
  let signal: AbortSignal | null | undefined;
  globalThis.fetch = ((_input: RequestInfo | URL, options?: RequestInit) => {
    signal = options?.signal;
    return new Promise<Response>((resolve) => {
      release = resolve;
    });
  }) as unknown as typeof fetch;
  const pending = businessFetch('A', '/api/v1/sales', { method: 'POST', body: '{}' }).catch(
    () => 'cancelled',
  );
  await clearBusinessCache();
  expect(signal?.aborted).toBe(true);
  release(json({ id: 'old-sale' }));
  expect(await pending).toBe('cancelled');
  expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
});
test('pagination keeps the explicit business on every request', async () => {
  const paths: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    paths.push(String(input));
    return json({ data: [{ id: paths.length }], total: 2 });
  }) as unknown as typeof fetch;
  expect(await fetchAllStockMovements('A')).toHaveLength(2);
  expect(paths).toHaveLength(2);
  expect(paths.every((path) => path.includes('/businesses/A/stock/movements'))).toBe(true);
});
