import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { action, primary, field } from '../../components/auth/formStyles';
import { useAuth } from '../../app/auth/auth-context';
import { useSignOut } from '../../lib/hooks/useSignOut';
import { invitationMessage, pendingInvitations } from '../../lib/invitations';
import { createBusiness } from '../../lib/api/me';
import { ApiError } from '../../lib/api/client';

const capMessage =
  'You can own up to two businesses. You can still join another business by invitation.';

export default function BusinessesPage() {
  const { user, me, businesses, selectBusiness, refreshMe, roleResolved } = useAuth();
  const { signOut, signingOut, signOutError } = useSignOut();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState('');
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const name = String(new FormData(event.currentTarget).get('name')).trim();
    if (!name || name.length > 120)
      return setError('Enter a business name of 1 to 120 characters.');
    setBusy(true);
    setError('');
    try {
      const id = await createBusiness(name);
      setCreated(id);
      if (await refreshMe(id)) void navigate('/inventory', { replace: true });
      else setError('Business created. Reload your businesses to open it.');
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 409
          ? capMessage
          : 'Could not confirm creation. Check your businesses before trying again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell>
      <div className="space-y-5 text-sm">
        <p className="text-[color:var(--color-muted)]">{user?.email}</p>
        {!roleResolved ? (
          <p role="status">Loading businesses…</p>
        ) : !me || created ? (
          <>
            <p role="alert">{error || 'Unable to load your businesses.'}</p>
            <button
              className={primary}
              onClick={() => {
                setCreated('');
                setError('');
                void refreshMe(created || undefined);
              }}
            >
              Reload businesses
            </button>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold tracking-tight">
              {businesses.length ? 'Choose a business' : 'Create your first business'}
            </h1>
            {businesses.map((b) => (
              <button
                disabled={busy}
                key={b.id}
                className="w-full flex justify-between gap-3 p-3 border border-[color:var(--color-border)] rounded-lg hover:bg-[color:var(--color-subtle)]"
                onClick={async () => {
                  await selectBusiness(b.id);
                  void navigate('/inventory', { replace: true });
                }}
              >
                <strong className="break-all">{b.name}</strong>
                <span className="capitalize">{b.role}</span>
              </button>
            ))}
            {me.creationCap.canCreateBusiness ? (
              <form className="space-y-3" onSubmit={create}>
                <label className="block">
                  Business name
                  <input
                    name="name"
                    className={field}
                    maxLength={120}
                    required
                    autoComplete="organization"
                  />
                </label>
                {error && <p role="alert">{error}</p>}
                <button disabled={busy} className={primary}>
                  {busy ? 'Creating…' : 'Create business'}
                </button>
              </form>
            ) : (
              <p>{capMessage}</p>
            )}
            <Invitations key={user?.id} />
          </>
        )}
        <div className="flex justify-between">
          <Link className={action} to="/settings/security">
            Account security
          </Link>
          <button className={action} disabled={signingOut || busy} onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
        {signOutError && <p role="alert">{signOutError}</p>}
      </div>
    </AuthShell>
  );
}

function Invitations() {
  const [items, setItems] = useState<Awaited<ReturnType<typeof pendingInvitations>>>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let ignore = false;
    void pendingInvitations().then(
      (data) => {
        if (!ignore) setItems(data);
      },
      (err) => {
        if (!ignore) setError(invitationMessage(err));
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);
  return (
    <section className="border-t border-[color:var(--color-border)] pt-4 space-y-2">
      <h2 className="font-bold">Accept invitation</h2>
      {error ? (
        <p role="alert">{error}</p>
      ) : !items ? (
        <p role="status">Checking invitations…</p>
      ) : items.length === 0 ? (
        <p>No pending invitations for this email.</p>
      ) : (
        items.map((i) => (
          <Link
            className={'block ' + action}
            key={i.id}
            to={'/invite/accept?id=' + encodeURIComponent(i.id)}
          >
            {i.organizationName} · {i.role}
          </Link>
        ))
      )}
      <button
        className={action}
        disabled={!items && !error}
        onClick={() => {
          setItems(undefined);
          setError('');
          setAttempt((a) => a + 1);
        }}
      >
        Refresh invitations
      </button>
    </section>
  );
}
