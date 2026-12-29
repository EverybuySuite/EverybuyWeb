import type { Me } from '../../types/me';

const key = (userId: string) => 'everybuy.business.' + userId;

export function rememberBusiness(userId: string, id: string | null) {
  try {
    if (id) sessionStorage.setItem(key(userId), id);
    else sessionStorage.removeItem(key(userId));
  } catch {
    // Storage can be disabled. The provider still holds this tab's selection.
  }
}

export function resolveBusiness(profile: Me, preferred?: string) {
  let id = preferred;
  if (!id) {
    try {
      id = sessionStorage.getItem(key(profile.userId)) ?? undefined;
    } catch {
      /* Storage disabled */
    }
  }
  return (
    profile.businesses.find((b) => b.id === id)?.id ??
    (!preferred && profile.businesses.length === 1 ? profile.businesses[0].id : null)
  );
}
