import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { primary, action } from '../../components/auth/formStyles';
import { useAuth } from '../../app/auth/auth-context';
import { invitationMessage, acceptInvitation, getInvitation } from '../../lib/invitations';

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const id = params.get('id')?.trim();
  return (
    <AuthShell>
      {id ? (
        <Invitation key={id} id={id} />
      ) : (
        <>
          <h1 className="text-xl font-semibold">Invitation unavailable</h1>
          <p className="my-4 text-sm">
            This link is missing its invitation ID. Check your pending invitations.
          </p>
          <Link className={action} to="/businesses">
            View businesses and invitations
          </Link>
        </>
      )}
    </AuthShell>
  );
}

function Invitation({ id }: { id: string }) {
  const { refreshMe, user } = useAuth();
  const navigate = useNavigate();
  const [invite, setInvite] = useState<Awaited<ReturnType<typeof getInvitation>>>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [joined, setJoined] = useState(false);
  useEffect(() => {
    let ignore = false;
    void getInvitation(id).then(
      (result) => {
        if (!ignore) setInvite(result);
      },
      (err) => {
        if (!ignore) setError(invitationMessage(err));
      },
    );
    return () => {
      ignore = true;
    };
  }, [id, attempt]);
  async function join() {
    if (busy || !invite) return;
    setError('');
    setBusy(true);
    try {
      const businessId = await acceptInvitation(id);
      setJoined(true);
      if (await refreshMe(businessId)) void navigate('/inventory', { replace: true });
      else setError('Invitation accepted. Reload your businesses to open it.');
    } catch (err) {
      setError(invitationMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4 text-sm">
      <h1 className="text-xl font-semibold">Accept invitation</h1>
      <p>Signed in as {user?.email}</p>
      {invite && !joined ? (
        <>
          <p>
            Join <strong>{invite.organizationName}</strong> as {invite.role}?
          </p>
          <button className={primary} disabled={busy} onClick={() => void join()}>
            {busy ? 'Joining…' : 'Accept invitation'}
          </button>
        </>
      ) : (
        !error && <p role="status">{joined ? 'Opening business…' : 'Checking your invitation…'}</p>
      )}
      {error && <p role="alert">{error}</p>}
      {error && !invite && (
        <button
          className={primary}
          onClick={() => {
            setError('');
            setAttempt((a) => a + 1);
          }}
        >
          Try again
        </button>
      )}
      <Link className={action} to="/businesses">
        View businesses and invitations
      </Link>
    </div>
  );
}
