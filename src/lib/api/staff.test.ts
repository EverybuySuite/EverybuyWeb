import { afterEach, describe, expect, test } from 'bun:test';
import { fetchStaffInvitations, inviteStaff } from './staff';

const originalFetch = globalThis.fetch;

interface CapturedRequest {
  url: string;
  init?: RequestInit;
}

function mockJson(body: unknown, status = 200): { request: () => CapturedRequest | undefined } {
  let captured: CapturedRequest | undefined;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    captured = { url: String(input), init };
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  }) as unknown as typeof fetch;

  return { request: () => captured };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('staff invitation API', () => {
  test('creates an email invitation with the backend fields only', async () => {
    const { request } = mockJson({
      message: 'Staff invitation sent',
      email: 'ada@example.com',
      expiresAt: '2026-10-31T12:00:00.000Z',
    });

    await inviteStaff('business-a', { name: 'Ada Obi', email: 'ada@example.com' });

    expect(request()?.url).toBe('http://localhost:3000/api/v1/auth/organization/invite-member');
    expect(request()?.init?.method).toBe('POST');
    expect(JSON.parse(String(request()?.init?.body))).toEqual({
      organizationId: 'business-a',
      email: 'ada@example.com',
      role: 'staff',
      resend: true,
    });
  });

  test('normalises organization invitations', async () => {
    mockJson([
      {
        id: 'invite-1',
        name: 'Ada Obi',
        email: 'ada@example.com',
        status: 'pending',
        createdBy: 'owner-1',
        expiresAt: '2026-10-31T12:00:00.000Z',
        acceptedAt: null,
        createdAt: '2026-10-30T12:00:00.000Z',
      },
    ]);

    const result = await fetchStaffInvitations('business-a');
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('invite-1');
  });

  test('returns an empty list when the backend has no invitation', async () => {
    mockJson([]);
    await expect(fetchStaffInvitations('business-a')).resolves.toEqual([]);
  });
});
