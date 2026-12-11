import { QueryClient, type QueryKey } from '@tanstack/react-query';
import { vi } from 'vitest';

/**
 * Onbellek yenilemelerini izler. `covers(key)`, o anahtari onekiyle kapsayan bir yenileme
 * yapildi mi soyler. Degisiklikten sonra okuyan her ekranin anahtari sinanir; yalnizca degisikligi
 * yapan ekranin anahtarini sinamak #357, #419 ve #506'yi kaciran yoldu.
 */
export function watchInvalidations() {
  const spy = vi.spyOn(QueryClient.prototype, 'invalidateQueries');
  const prefixes = () => spy.mock.calls.map(([filters]) => filters?.queryKey ?? []);
  return {
    covers: (key: QueryKey) =>
      prefixes().some((prefix) => prefix.every((part, i) => part === key[i])),
  };
}
