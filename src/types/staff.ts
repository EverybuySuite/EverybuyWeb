// Legacy TeamSection types pending the W-07 and W-11 migration.
export type StaffRole = 'owner' | 'admin' | 'manager' | 'staff';

export interface StaffMember {
  staffId: string;
  userId: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

/** Body of PATCH /staff/:staffId. At least one field is required (409 otherwise). */
export interface UpdateStaffInput {
  role?: StaffRole;
  active?: boolean;
}

export interface InviteStaffResult {
  message: string;
  email: string;
  expiresAt: string;
}

export interface CreatedStaff {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: StaffRole;
  active: boolean;
}

/** Backend pg enum `staff_invitation_status`. */
export type InvitationStatus = 'pending' | 'processing' | 'accepted';

/**
 * Row from GET /staff/invitations. The backend also returns `tokenHash`; it is
 * omitted from this type because the frontend never reads or displays it.
 */
export interface StaffInvitation {
  id: string;
  name: string;
  email: string;
  status: InvitationStatus;
  createdBy: string;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}
