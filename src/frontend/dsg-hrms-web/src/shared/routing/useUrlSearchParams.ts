import { useCallback, useLayoutEffect, useRef } from 'react';
import {
  createSearchParams,
  // Tek izinli kullanim: bu sarmalayici (eslint no-restricted-imports, #469).
  // eslint-disable-next-line no-restricted-imports
  useSearchParams,
  type NavigateOptions,
  type URLSearchParamsInit,
} from 'react-router';

/** Yeni parametreler ya da EN GUNCEL parametrelerden yenisini ureten islev. */
export type UrlSearchParamsUpdate =
  URLSearchParamsInit | ((latest: URLSearchParams) => URLSearchParamsInit);

export type SetUrlSearchParams = (next: UrlSearchParamsUpdate, options?: NavigateOptions) => void;

/**
 * Adres cubugundaki sorgu parametreleri; `useSearchParams` yerine kullanilir (#469).
 *
 * Neden: React Router'in islev bicimindeki guncelleyicisi en guncel adresi degil, bileseni son
 * cizen andaki parametreleri alir. Yonlendirici yeni adresi hemen yazar ama cizimi gecis olarak
 * erteler; bu arada calisan bir zamanlayici (or. gecikmeli arama) ya da art arda iki cagri, az
 * once yazilan degisikligi eski parametrelerle ezer. Personel listesinde gorunum secimi boyle
 * kayboldu (#469); "Temizle" de ayni yoldan etkisiz kalmisti (#373).
 *
 * Bu sarmalayici son yazilan parametreleri kendisi tutar: guncelleyici her zaman onu alir.
 * Adres disaridan degisirse (geri tusu, baska bir baglanti) cizimden sonra ona doner.
 * Dondurulen guncelleyici kararlidir; zamanlayicida eski bir kopyasi da dogru calisir.
 */
export function useUrlSearchParams(): [URLSearchParams, SetUrlSearchParams] {
  const [params, setParams] = useSearchParams();
  const latest = useRef(params);
  const write = useRef(setParams);

  useLayoutEffect(() => {
    latest.current = params;
    write.current = setParams;
  }, [params, setParams]);

  const update = useCallback<SetUrlSearchParams>((next, options) => {
    const resolved = createSearchParams(
      typeof next === 'function' ? next(new URLSearchParams(latest.current)) : next,
    );
    latest.current = resolved;
    write.current(resolved, options);
  }, []);

  return [params, update];
}
