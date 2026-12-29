import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { field, primary, action } from '../../components/auth/formStyles';
import { signUp, sendVerificationEmail } from '../../lib/api/auth';
import { ApiError } from '../../lib/api/client';

export default function SignUpPage() {
  const { state } = useLocation();
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setResent(false);
    setBusy(true);
    try {
      if (address) {
        await sendVerificationEmail(address);
        setResent(true);
        return;
      }
      const data = new FormData(event.currentTarget);
      const name = String(data.get('name')).trim();
      const email = String(data.get('email')).trim();
      const password = String(data.get('password'));
      if (!name) return setError('Enter your name.');
      if (password !== data.get('confirmation')) return setError('The passwords do not match.');
      await signUp(name, email, password);
      setAddress(email);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429)
        setError('Too many requests. Wait a moment and try again.');
      else if (address) setError('We could not confirm the verification email request. Try again.');
      else if (err instanceof ApiError && err.status === 403)
        setError('Registration is unavailable. Contact the business owner for help.');
      else
        setError(
          'We could not confirm registration. Try again or sign in if you already have an account.',
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthShell>
      <form onSubmit={submit} className="space-y-4 text-sm">
        <h1 className="text-xl font-semibold tracking-tight">
          {address ? 'Verify your email' : 'Create your account'}
        </h1>
        {address ? (
          <p role="status">
            {resent ? 'Verification email requested. ' : ''}Check {address} for a verification link,
            then sign in. Check your spam folder too.
          </p>
        ) : (
          <>
            <p>Use the email address that received your invitation if you have one.</p>
            <label className="block">
              Full name
              <input className={field} name="name" autoComplete="name" required />
            </label>
            <label className="block">
              Email
              <input className={field} name="email" type="email" autoComplete="email" required />
            </label>
            <label className="block">
              Password (12–128 characters)
              <input
                className={field}
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
              />
            </label>
            <label className="block">
              Confirm password
              <input
                className={field}
                name="confirmation"
                type="password"
                autoComplete="new-password"
                required
              />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className={primary}>
          {address
            ? busy
              ? 'Sending…'
              : 'Resend verification email'
            : busy
              ? 'Creating account…'
              : 'Create account'}
        </button>
        <Link className={action} to="/signin" state={state}>
          Back to sign in
        </Link>
      </form>
    </AuthShell>
  );
}
