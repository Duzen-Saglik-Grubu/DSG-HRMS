import { act, render } from '@testing-library/react';
// Karsilastirma icin kutuphanenin kendi kancasi da kullanilir.
// eslint-disable-next-line no-restricted-imports
import { createMemoryRouter, RouterProvider, useSearchParams } from 'react-router';
import { useEffect } from 'react';
import { describe, expect, it } from 'vitest';
import { useUrlSearchParams } from '../useUrlSearchParams';

/**
 * Adres parametrelerinin yaris kosulu (#469, #373). Art arda iki islev bicimli guncelleme,
 * cizim beklenmeden yapilir: zamanlayicidaki gecikmeli arama ile gorunum seciminin ayni anda
 * adresi yazmasinin aynisidir.
 */
type Setter = (next: (latest: URLSearchParams) => URLSearchParams) => void;

function renderWith(useHook: () => Setter) {
  const captured: { first?: Setter; current?: Setter } = {};
  const remember = (set: Setter) => {
    captured.first ??= set;
    captured.current = set;
  };
  function Probe() {
    const set = useHook();
    useEffect(() => remember(set));
    return null;
  }
  const router = createMemoryRouter([{ path: '/list', element: <Probe /> }], {
    initialEntries: ['/list?q=ilk'],
  });
  render(<RouterProvider router={router} />);
  return { router, captured };
}

const withParam = (key: string, value: string) => (latest: URLSearchParams) => {
  const next = new URLSearchParams(latest);
  next.set(key, value);
  return next;
};

const useWrapped = (): Setter => {
  const [, set] = useUrlSearchParams();
  return set;
};

const useLibrary = (): Setter => {
  const [, set] = useSearchParams();
  return set;
};

describe('useUrlSearchParams', () => {
  it('kutuphanenin kendi guncelleyicisi art arda iki cagride ilkini kaybeder (yarisin kaniti)', async () => {
    const { router, captured } = renderWith(useLibrary);

    await act(async () => {
      captured.current!(withParam('view', 'table'));
      captured.current!(withParam('q', 'ikinci'));
      // Yonlendirici guncellemesi mikro gorevde tamamlanir.
      await Promise.resolve();
    });

    // Bu test duserse kutuphane duzeltilmistir; sarmalayicinin gerekcesi yeniden degerlendirilir.
    expect(router.state.location.search).toBe('?q=ikinci');
  });

  it('art arda iki cagride ikisini de korur', async () => {
    const { router, captured } = renderWith(useWrapped);

    await act(async () => {
      captured.current!(withParam('view', 'table'));
      captured.current!(withParam('q', 'ikinci'));
      // Yonlendirici guncellemesi mikro gorevde tamamlanir.
      await Promise.resolve();
    });

    const params = new URLSearchParams(router.state.location.search);
    expect(params.get('view')).toBe('table');
    expect(params.get('q')).toBe('ikinci');
  });

  it('zamanlayicida kalan eski kopya da en guncel adresi kullanir', async () => {
    const { router, captured } = renderWith(useWrapped);

    await act(async () => {
      captured.current!(withParam('view', 'table'));
      // Yonlendirici guncellemesi mikro gorevde tamamlanir.
      await Promise.resolve();
    });
    await act(async () => {
      captured.first!(withParam('q', 'gecikmeli'));
      // Yonlendirici guncellemesi mikro gorevde tamamlanir.
      await Promise.resolve();
    });

    const params = new URLSearchParams(router.state.location.search);
    expect(params.get('view')).toBe('table');
    expect(params.get('q')).toBe('gecikmeli');
  });

  it('adres disaridan degisince ona doner', async () => {
    const { router, captured } = renderWith(useWrapped);

    await act(async () => {
      await router.navigate('/list?status=terminated');
    });
    await act(async () => {
      captured.current!(withParam('view', 'table'));
      // Yonlendirici guncellemesi mikro gorevde tamamlanir.
      await Promise.resolve();
    });

    const params = new URLSearchParams(router.state.location.search);
    expect(params.get('status')).toBe('terminated');
    expect(params.get('view')).toBe('table');
    expect(params.get('q')).toBeNull();
  });
});
