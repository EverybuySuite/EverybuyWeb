import { useAuth } from '../../app/auth/auth-context';
import { TwoFactorSettings } from '../../components/settings/TwoFactorSettings';
import { PasskeySettings } from '../../components/settings/PasskeySettings';
export function SecuritySettingsPage() {
  const { user, refreshSession } = useAuth();
  const twoFactorEnabled = user?.twoFactorEnabled === true;

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[color:var(--color-ink)] lg:text-[32px]">
          Security
        </h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted)]">
          Manage sign-in protection for your account.
        </p>
      </div>

      <TwoFactorSettings enabled={twoFactorEnabled} refreshSession={refreshSession} />

      <PasskeySettings twoFactorEnabled={twoFactorEnabled} />
    </div>
  );
}
