import { clearBusinessCache } from '../../lib/businessCache';
import { cancelBusinessRequests } from '../../lib/businessRequests';
import { queryClient } from '../../lib/queryClient';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
  type SignInResult,
} from './auth-context';
import {
  fetchSession,
  signInWithEmail,
  verifyTwoFactorBackupCode,
  signOut as signOutRequest,
  verifyTwoFactorOtp,
  verifyTwoFactorTotp,
} from '../../lib/api/auth';
import { fetchMe } from '../../lib/api/me';
import { UNAUTHORIZED_EVENT } from '../../lib/api/client';
import { isTwoFactorChallenge, type AuthUser, type TwoFactorMethod } from '../../types/auth';
import { rememberBusiness, resolveBusiness } from './selection';
import type { Me } from '../../types/me';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [roleResolved, setRoleResolved] = useState(false);

  const [businessId, setBusinessId] = useState<string | null>(null);
  const activeBusiness = me?.businesses.find((b) => b.id === businessId) ?? null;
  const sessionUserId = useRef<string | null>(null);
  const revision = useRef(0);

  const clearSession = useCallback(() => {
    revision.current++;
    cancelBusinessRequests();
    void queryClient.cancelQueries();
    queryClient.clear();
    if (sessionUserId.current) rememberBusiness(sessionUserId.current, null);
    setBusinessId(null);
    sessionUserId.current = null;
    setUser(null);
    setMe(null);
    setRoleResolved(true);
    setStatus('unauthenticated');
  }, []);

  const loadMe = useCallback(
    async (expectedUserId: string | null, preferred?: string) => {
      if (!expectedUserId) return false;
      const request = ++revision.current;
      setRoleResolved(false);
      try {
        const profile = await fetchMe();
        if (request !== revision.current) return false;
        if (profile.userId !== expectedUserId) {
          clearSession();
          return false;
        }
        const id = resolveBusiness(profile, preferred);
        rememberBusiness(profile.userId, id);
        await clearBusinessCache();
        if (request !== revision.current) return false;
        setBusinessId(id);
        setMe(profile);
        return !preferred || preferred === id;
      } catch {
        if (request === revision.current) {
          setMe(null);
          setBusinessId(null);
        }
        return false;
      } finally {
        if (request === revision.current) setRoleResolved(true);
      }
    },
    [clearSession],
  );

  const selectBusiness = useCallback(
    async (id: string) => {
      if (!me || !me.businesses.some((b) => b.id === id)) return;
      const request = ++revision.current;
      setRoleResolved(false);
      await clearBusinessCache();
      if (request !== revision.current) return;
      rememberBusiness(me.userId, id);
      setBusinessId(id);
      setRoleResolved(true);
    },
    [me],
  );

  useEffect(() => {
    let ignore = false;

    async function loadSession() {
      try {
        const session = await fetchSession();
        if (ignore) return;
        if (!session) {
          clearSession();
          return;
        }
        sessionUserId.current = session.user.id;
        setUser(session.user);
        setStatus('authenticated');
        await loadMe(session.user.id);
      } catch {
        // No session could be read (offline, API down, invalid cookie).
        // Treat the visitor as signed out; the sign-in screen reports the
        // connection problem if they try to submit.
        if (ignore) return;
        clearSession();
      }
    }

    void loadSession();

    return () => {
      ignore = true;
    };
  }, [clearSession, loadMe]);

  useEffect(() => {
    function handleUnauthorized() {
      clearSession();
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [clearSession]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      const response = await signInWithEmail(email, password);

      if (isTwoFactorChallenge(response)) {
        return {
          twoFactorRequired: true,
          methods: response.twoFactorMethods ?? [],
        };
      }

      sessionUserId.current = response.user.id;
      setUser(response.user);
      setStatus('authenticated');
      await loadMe(response.user.id);
      return { twoFactorRequired: false, methods: [] };
    },
    [loadMe],
  );

  const verifyTwoFactor = useCallback(
    async (code: string, method: TwoFactorMethod) => {
      const response =
        method === 'totp'
          ? await verifyTwoFactorTotp(code)
          : method === 'otp'
            ? await verifyTwoFactorOtp(code)
            : await verifyTwoFactorBackupCode(code);

      sessionUserId.current = response.user.id;
      setUser(response.user);
      setStatus('authenticated');
      await loadMe(response.user.id);
    },
    [loadMe],
  );

  const signInWithPasskey = useCallback(async () => {
    // Load the Better Auth browser client only when passwordless sign-in is
    // requested, so it is not part of the initial authenticated bundle.
    const { signInWithPasskey: requestPasskeySignIn } = await import('../../lib/api/passkeys');
    const result = await requestPasskeySignIn();
    sessionUserId.current = result.user.id;
    setUser(result.user);
    setStatus('authenticated');
    await loadMe(result.user.id);
  }, [loadMe]);

  const signOut = useCallback(async () => {
    await signOutRequest();
    clearSession();
  }, [clearSession]);

  const refreshMe = useCallback(
    (preferred?: string) => {
      return loadMe(sessionUserId.current, preferred);
    },
    [loadMe],
  );

  const refreshSession = useCallback(async () => {
    const expected = sessionUserId.current;
    try {
      const session = await fetchSession();
      if (!expected || sessionUserId.current !== expected) return;
      if (!session || session.user.id !== expected) {
        clearSession();
        return;
      }
      sessionUserId.current = session.user.id;
      setUser(session.user);
    } catch {
      // Keep the existing session state; a transient read failure should not
      // sign the user out.
    }
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      me,
      businesses: me?.businesses ?? [],
      businessId,
      activeBusiness,
      selectBusiness,
      isOwner: activeBusiness?.role === 'owner',
      roleResolved,
      refreshMe,
      refreshSession,
      signIn,
      verifyTwoFactor,
      signInWithPasskey,
      signOut,
    }),
    [
      status,
      user,
      me,
      businessId,
      activeBusiness,
      selectBusiness,
      roleResolved,
      refreshMe,
      refreshSession,
      signIn,
      verifyTwoFactor,
      signInWithPasskey,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
