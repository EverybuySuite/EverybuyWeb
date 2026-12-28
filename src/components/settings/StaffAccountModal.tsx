import { useState } from 'react';
import { useBusinessApi } from '../../lib/hooks/useBusinessApi';
import * as staffApi from '../../lib/api/staff';
import type { CreatedStaff, StaffRole } from '../../types/staff';
import { BottomSheet } from '../ui/BottomSheet';
export function StaffAccountModal({
  onClose,
  onInvited,
  defaultRole,
}: {
  onClose: () => void;
  onCreated: (staff: CreatedStaff) => void;
  onInvited: (email: string) => void;
  defaultRole: StaffRole;
}) {
  const { inviteStaff } = useBusinessApi(staffApi);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>(defaultRole);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  return (
    <BottomSheet onClose={onClose} title="Invite team member">
      <form
        className="p-5 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (pending) return;
          setPending(true);
          setError('');
          try {
            await inviteStaff({ name: '', email: email.trim(), role });
            onInvited(email.trim());
            onClose();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to invite member.');
          } finally {
            setPending(false);
          }
        }}
      >
        <label className="block">
          Role
          <select
            value={role}
            onChange={(event) => setRole(event.target.value as StaffRole)}
            className="input w-full"
          >
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label className="block">
          Email
          <input
            className="input w-full"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <p>The recipient signs in or creates their own account to accept this invitation.</p>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? 'Sending…' : 'Send invitation'}
        </button>
      </form>
    </BottomSheet>
  );
}
