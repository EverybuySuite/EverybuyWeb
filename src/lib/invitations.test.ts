import { describe, expect, test } from 'bun:test';
import {
  acceptInvitation,
  getInvitation,
  pendingInvitations,
  invitationError,
  invitationStatusLabel,
  invitationStatusOf,
  isPendingInvitation,
} from './invitations';

describe('owner invitation status', () => {
  const future = '2030-01-01T00:00:00.000Z';
  const past = '2020-01-01T00:00:00.000Z';
  const now = new Date('2026-10-30T12:00:00.000Z');

  test('shows pending, processing, accepted and expired states', () => {
    expect(
      invitationStatusOf({ status: 'pending', expiresAt: future, acceptedAt: null }, now),
    ).toBe('pending');
    expect(
      invitationStatusOf({ status: 'processing', expiresAt: future, acceptedAt: null }, now),
    ).toBe('processing');
    expect(
      invitationStatusOf({ status: 'accepted', expiresAt: future, acceptedAt: future }, now),
    ).toBe('accepted');
    expect(invitationStatusOf({ status: 'pending', expiresAt: past, acceptedAt: null }, now)).toBe(
      'expired',
    );
  });

  test('labels every supported status', () => {
    expect(invitationStatusLabel('pending')).toBe('Pending');
    expect(invitationStatusLabel('processing')).toBe('Processing');
    expect(invitationStatusLabel('accepted')).toBe('Accepted');
    expect(invitationStatusLabel('expired')).toBe('Expired');
  });

  test('keeps only invitations that still need accepting', () => {
    expect(
      isPendingInvitation({ status: 'pending', expiresAt: future, acceptedAt: null }, now),
    ).toBe(true);
    expect(
      isPendingInvitation({ status: 'processing', expiresAt: future, acceptedAt: null }, now),
    ).toBe(true);
    expect(
      isPendingInvitation({ status: 'accepted', expiresAt: future, acceptedAt: future }, now),
    ).toBe(false);
    expect(isPendingInvitation({ status: 'pending', expiresAt: past, acceptedAt: null }, now)).toBe(
      false,
    );
    // A stale pending row past its expiry must not sit in "Pending invitations".
    expect(
      isPendingInvitation(
        { status: 'pending', expiresAt: past, acceptedAt: null },
        new Date('2019-12-31T23:59:59.000Z'),
      ),
    ).toBe(true);
  });
});

test('organization client lists, previews and accepts by ID with the session cookie', async () => {
  const original = globalThis.fetch;
  const requests: Request[] = [];
  const invite = {
    id: 'invite1',
    organizationId: 'shop2',
    status: 'pending',
    expiresAt: '2099-10-10',
    organizationName: 'Market',
  };
  const results = [
    [invite, { ...invite, status: 'accepted' }, { ...invite, expiresAt: '2000-01-01' }],
    invite,
    { member: { organizationId: 'shop2' }, invitation: invite },
  ];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(new Request(input, init));
    return Response.json(results.shift());
  }) as typeof fetch;
  try {
    const pending = await pendingInvitations();
    expect(pending.map((i) => i.id)).toEqual(['invite1']);
    expect((await getInvitation('invite1')).organizationName).toBe('Market');
    await expect(acceptInvitation('invite1')).resolves.toBe('shop2');
    expect(
      requests.map((r) => [
        r.method,
        new URL(r.url).pathname + new URL(r.url).search,
        r.credentials,
      ]),
    ).toEqual([
      ['GET', '/api/v1/auth/organization/list-user-invitations', 'include'],
      ['GET', '/api/v1/auth/organization/get-invitation?id=invite1', 'include'],
      ['POST', '/api/v1/auth/organization/accept-invitation', 'include'],
    ]);
    expect(await requests[2].json()).toEqual({ invitationId: 'invite1' });
  } finally {
    globalThis.fetch = original;
  }
});
test('invitation failures explain verification, expiry and throttling', () => {
  expect(invitationError(403)).toContain('verified email');
  expect(invitationError(400)).toContain('expired');
  expect(invitationError(429)).toContain('Wait');
});
