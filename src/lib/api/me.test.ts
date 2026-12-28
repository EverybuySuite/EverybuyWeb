import { afterEach, expect, test } from 'bun:test';
import { createBusiness, fetchMe } from './me';
import { signUp } from './auth';

const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});
function respond(body: unknown, status = 200) {
  const calls: Request[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(new Request(input, init));
    return Response.json(body, { status });
  }) as typeof fetch;
  return calls;
}
test('registration posts a global account without a business or role', async () => {
  const calls = respond({ user: { id: 'abc' }, token: null });
  await signUp(' Ada ', ' ada@example.com ', 'twelve-chars');
  expect(calls[0].url).toEndWith('/api/v1/auth/sign-up/email');
  expect(calls[0].method).toBe('POST');
  expect(await calls[0].json()).toEqual({
    name: 'Ada',
    email: 'ada@example.com',
    password: 'twelve-chars',
  });
});
test('registration requires confirmation from the backend', async () => {
  respond({});
  await expect(signUp('A', 'a@example.com', 'twelve-chars')).rejects.toThrow('not confirmed');
});
test('GET /me preserves a zero-membership profile and the backend cap', async () => {
  const me = {
    userId: 'a',
    name: 'Ada',
    email: 'a@example.com',
    businesses: [],
    creationCap: { limit: 2, ownedCount: 2, canCreateBusiness: false },
  };
  const calls = respond(me);
  await expect(fetchMe()).resolves.toEqual(me);
  expect(calls[0].url).toEndWith('/api/v1/me');
});
test('a failed profile lookup is distinct from having no memberships', async () => {
  respond({}, 403);
  await expect(fetchMe()).rejects.toMatchObject({ status: 403 });
  respond([]);
  await expect(fetchMe()).rejects.toThrow('Incomplete');
});
test('business creation posts just a name and uses the returned organization ID', async () => {
  const calls = respond({ id: 'shop' }, 201);
  await expect(createBusiness(' Market ')).resolves.toBe('shop');
  expect(calls[0].url).toEndWith('/api/v1/businesses');
  expect(calls[0].method).toBe('POST');
  expect(await calls[0].json()).toEqual({ name: 'Market' });
});
test('business creation preserves cap conflicts', async () => {
  respond({ message: 'A user can own at most two businesses.' }, 409);
  await expect(createBusiness('Third')).rejects.toMatchObject({ status: 409 });
});
