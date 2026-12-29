import { businessRequestSignal } from '../businessRequests';
import { authClient } from '../auth-client';
import { ApiError } from './client';
import { queryClient } from '../queryClient';
import type {
  StaffMember,
  StaffInvitation,
  UpdateStaffInput,
  InviteStaffResult,
} from '../../types/staff';
function unwrap<T>(result: {
  data: T;
  error: { message?: string; status: number } | null;
}): NonNullable<T> {
  if (result.error)
    throw new ApiError(result.error.message || 'Team request failed.', result.error.status);
  if (result.data == null) throw new Error('Missing team response.');
  return result.data;
}
function requireBusiness(id: string) {
  if (!id.trim()) throw new Error('Select a business first.');
}
export async function fetchStaff(businessId: string): Promise<StaffMember[]> {
  requireBusiness(businessId);
  return queryClient.fetchQuery({
    queryKey: ['business', businessId, 'members'],
    queryFn: async ({ signal }) => {
      const data = unwrap(
        await authClient.organization.listMembers({
          query: { organizationId: businessId },
          fetchOptions: { signal: AbortSignal.any([signal, businessRequestSignal()]) },
        }),
      );
      return data.members.map((m) => ({
        staffId: m.id,
        userId: m.userId,
        name: m.user.name,
        email: m.user.email,
        role: m.role as StaffMember['role'],
        active: true,
        createdAt: new Date(m.createdAt).toISOString(),
      }));
    },
  });
}
export async function updateStaff(
  businessId: string,
  staffId: string,
  input: UpdateStaffInput,
): Promise<StaffMember[]> {
  requireBusiness(businessId);
  const signal = businessRequestSignal();
  if (input.active !== undefined)
    throw new Error('Membership suspension is unavailable. Use member removal in team management.');
  if (!input.role || input.role === 'owner')
    throw new Error('Use ownership transfer to assign an owner.');
  unwrap(
    await authClient.organization.updateMemberRole({
      organizationId: businessId,
      fetchOptions: { signal },
      memberId: staffId,
      role: input.role,
    }),
  );
  signal.throwIfAborted();
  await queryClient.invalidateQueries({ queryKey: ['business', businessId] });
  return (await fetchStaff(businessId)).filter((member) => member.staffId === staffId);
}
export async function inviteStaff(
  businessId: string,
  input: { name: string; email: string; role?: StaffMember['role'] },
): Promise<InviteStaffResult> {
  requireBusiness(businessId);
  const signal = businessRequestSignal();
  const data = unwrap(
    await authClient.organization.inviteMember({
      organizationId: businessId,
      email: input.email,
      fetchOptions: { signal },
      role: input.role ?? 'staff',
      resend: true,
    }),
  );
  signal.throwIfAborted();
  await queryClient.invalidateQueries({ queryKey: ['business', businessId] });
  return {
    message: 'Invitation sent',
    email: data.email,
    expiresAt: new Date(data.expiresAt).toISOString(),
  };
}
export async function fetchStaffInvitations(businessId: string): Promise<StaffInvitation[]> {
  requireBusiness(businessId);
  return queryClient.fetchQuery({
    queryKey: ['business', businessId, 'invitations'],
    queryFn: async ({ signal }) => {
      const data = unwrap(
        await authClient.organization.listInvitations({
          query: { organizationId: businessId },
          fetchOptions: { signal: AbortSignal.any([signal, businessRequestSignal()]) },
        }),
      );
      return data.map((i) => ({
        id: i.id,
        name: i.email,
        email: i.email,
        status: i.status as StaffInvitation['status'],
        createdBy: i.inviterId,
        expiresAt: new Date(i.expiresAt).toISOString(),
        acceptedAt: null,
        createdAt: new Date(i.createdAt).toISOString(),
      }));
    },
  });
}
export async function resendStaffInvitation(
  businessId: string,
  email: string,
  role: StaffMember['role'] = 'staff',
): Promise<InviteStaffResult> {
  return inviteStaff(businessId, { name: '', email, role });
}
export async function deleteStaffInvitation(
  businessId: string,
  invitationId: string,
): Promise<void> {
  requireBusiness(businessId);
  const signal = businessRequestSignal();
  const invitations = await fetchStaffInvitations(businessId);
  signal.throwIfAborted();
  if (!invitations.some((i) => i.id === invitationId))
    throw new Error('Invitation does not belong to this business.');
  unwrap(
    await authClient.organization.cancelInvitation({
      invitationId,
      fetchOptions: { signal },
    }),
  );
  signal.throwIfAborted();
  await queryClient.invalidateQueries({ queryKey: ['business', businessId] });
}
