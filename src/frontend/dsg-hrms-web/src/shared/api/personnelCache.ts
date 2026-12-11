import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from './queryKeys';

/**
 * Bir kisinin kaydi (gorev, acil durum kisisi, evlilik, esas sicil...) degisince kart, Profilim
 * ve personel listesi BIRLIKTE yenilenir: liste bu alanlarla suzulur ve kart anahtari tek basina
 * yenilenirse liste 60 sn bayat kalir. Ayni sinif uc kez cikti (#357, #419, #506); ekranlar
 * anahtarlari kendisi saymaz, bu yardimciyi cagirir. ESLint, kart ve liste anahtarinin bu dosya
 * disinda dogrudan yenilenmesini yasaklar (eslint.config.js).
 */
export async function invalidatePersonRecord(queryClient: QueryClient): Promise<void> {
  /* eslint-disable no-restricted-syntax -- kart ve liste anahtarinin tek izinli yenileme yeri */
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.personnel.cards }),
    queryClient.invalidateQueries({ queryKey: queryKeys.personnel.persons }),
  ]);
  /* eslint-enable no-restricted-syntax */
}
