import { useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../../app/auth/auth-context';

type Bound<T> = {
  [K in keyof T]: T[K] extends (businessId: string, ...args: infer A) => infer R
    ? (...args: A) => R
    : never;
};
export function useBusinessApi<T extends object>(api: T): Bound<T> {
  const { businessId } = useAuth();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return useMemo(
    () =>
      Object.fromEntries(
        Object.entries(api).map(([name, fn]) => [
          name,
          (...args: unknown[]) => {
            if (!mounted.current) throw new DOMException('Business view closed.', 'AbortError');
            if (!businessId) throw new Error('Select a business first.');
            return fn(businessId, ...args);
          },
        ]),
      ) as Bound<T>,
    [api, businessId],
  );
}
