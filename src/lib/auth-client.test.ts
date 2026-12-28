import { expect, test } from 'bun:test';
import { authClient } from './auth-client';

test('organization permissions distinguish the four business roles', () => {
  const { checkRolePermission } = authClient.organization;
  for (const role of ['owner', 'admin', 'manager', 'staff'] as const) {
    expect(checkRolePermission({ role, permissions: { ownership: ['transfer'] } })).toBe(
      role === 'owner',
    );
    expect(checkRolePermission({ role, permissions: { profitReport: ['read'] } })).toBe(
      role === 'owner' || role === 'admin',
    );
    expect(checkRolePermission({ role, permissions: { stock: ['adjust'] } })).toBe(
      role !== 'staff',
    );
    expect(checkRolePermission({ role, permissions: { sale: ['create'] } })).toBe(true);
  }
});
