import type { StaffInvitation } from '../types/staff';

export type InvitationDisplayStatus = 'pending' | 'processing' | 'accepted' | 'expired';

class InvitationError extends Error {}

export function invitationMessage(error: unknown) {
  return error instanceof InvitationError ? error.message : invitationError();
}

export function invitationError(status?: number) {
  if (status === 401) return 'Your session expired. Sign in again.';
  if (status === 403)
    return 'Sign in with the verified email address that received this invitation.';
  if (status === 400 || status === 404 || status === 409)
    return 'This invitation is unavailable. It may have expired or already been used. Ask the owner for a new invitation.';
  if (status === 429) return 'Too many requests. Wait a moment and try again.';
  return 'We could not reach the invitation service. Please try again.';
}

async function organization() {
  const { authClient } = await import('./auth-client');
  return authClient.organization;
}

export async function pendingInvitations() {
  const { data, error } = await (await organization()).listUserInvitations();
  if (error) throw new InvitationError(invitationError(error.status));
  return data.filter((i) => i.status === 'pending' && new Date(i.expiresAt).getTime() > Date.now());
}

export async function getInvitation(id: string) {
  const { data, error } = await (await organization()).getInvitation({ query: { id } });
  if (error) throw new InvitationError(invitationError(error.status));
  return data;
}

export async function acceptInvitation(invitationId: string) {
  const { data, error } = await (await organization()).acceptInvitation({ invitationId });
  if (error) throw new InvitationError(invitationError(error.status));
  if (!data.member?.organizationId)
    throw new InvitationError('Check your business list to confirm membership.');
  return data.member.organizationId;
}
/** Status shown in the owner's pending-invitation list. */
export function invitationStatusOf(
  invitation: Pick<StaffInvitation, 'status' | 'expiresAt' | 'acceptedAt'>,
  now: Date = new Date(),
): InvitationDisplayStatus {
  if (invitation.status === 'accepted' || invitation.acceptedAt) {
    return 'accepted';
  }
  if (invitation.status === 'processing') {
    return 'processing';
  }

  const expiresAt = new Date(invitation.expiresAt).getTime();
  if (Number.isFinite(expiresAt) && expiresAt <= now.getTime()) {
    return 'expired';
  }

  return 'pending';
}

/**
 * True only for invitations that are still waiting to be accepted.
 *
 * `GET /api/v1/staff/invitations` returns every invitation row, including
 * accepted ones, so the owner's "Pending invitations" section filters with
 * this helper: an accepted invitation already produced a team member and an
 * expired one can no longer be accepted, so neither belongs in that list.
 */
export function isPendingInvitation(
  invitation: Pick<StaffInvitation, 'status' | 'expiresAt' | 'acceptedAt'>,
  now: Date = new Date(),
): boolean {
  const status = invitationStatusOf(invitation, now);
  return status === 'pending' || status === 'processing';
}

export function invitationStatusLabel(status: InvitationDisplayStatus): string {
  if (status === 'processing') return 'Processing';
  if (status === 'accepted') return 'Accepted';
  if (status === 'expired') return 'Expired';
  return 'Pending';
}
