import { expect, test } from 'bun:test';
import type { Me } from '../../types/me';
import { rememberBusiness, resolveBusiness } from './selection';
import { signInDestination } from './RouteGuards';

function profile(...ids: string[]): Me {
  return {
    userId: 'user1',
    name: 'Ada',
    email: 'ada@example.com',
    businesses: ids.map((id) => ({
      id,
      name: id,
      slug: id,
      role: 'staff',
      logo: null,
      createdAt: '2026-12-01',
    })),
    creationCap: { ownedCount: 0, limit: 2, canCreateBusiness: true },
  };
}

test('zero or several memberships require a choice and a sole membership opens directly', () => {
  expect(resolveBusiness(profile())).toBeNull();
  expect(resolveBusiness(profile('one'))).toBe('one');
  expect(resolveBusiness(profile('one', 'two'))).toBeNull();
});
test('a requested new business must be present after refreshing memberships', () => {
  expect(resolveBusiness(profile('one'), 'two')).toBeNull();
  expect(resolveBusiness(profile('one', 'two'), 'two')).toBe('two');
});
test('tab choices are independent, user-scoped and checked against current memberships', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  function tab() {
    const values = new Map<string, string>();
    return {
      setItem: (k: string, v: string) => values.set(k, v),
      getItem: (k: string) => values.get(k),
      removeItem: (k: string) => values.delete(k),
    };
  }
  const first = tab(),
    second = tab();
  const activate = (value: ReturnType<typeof tab>) =>
    Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value });
  const me = profile('one', 'two');
  try {
    activate(first);
    rememberBusiness(me.userId, 'one');
    activate(second);
    rememberBusiness(me.userId, 'two');
    expect(resolveBusiness(me)).toBe('two');
    activate(first);
    expect(resolveBusiness(me)).toBe('one');
    expect(resolveBusiness({ ...me, userId: 'user2' })).toBeNull();
    expect(resolveBusiness(profile('two', 'three'))).toBeNull();
    rememberBusiness(me.userId, null);
    expect(resolveBusiness(me)).toBeNull();
    activate(second);
    expect(resolveBusiness(me)).toBe('two');
  } finally {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else Reflect.deleteProperty(globalThis, 'sessionStorage');
  }
});
test('authentication returns to a local invitation, never a different origin', () => {
  expect(signInDestination({ from: '/invite/accept?id=i1' })).toBe('/invite/accept?id=i1');
  for (const from of ['//example.org', 'https://example.org', '/\\example.org'])
    expect(signInDestination({ from })).toBe('/inventory');
});
