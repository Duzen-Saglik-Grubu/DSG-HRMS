import { apiClient } from '@/shared/api/client';

const path = (personId: string) =>
  `/personnel/persons/${encodeURIComponent(personId)}/employment-order`;

/**
 * Cok sicilli kiside aktif sicil sirasi (degisiklik talebi #424, KR-146; SYG-PERS-080). Yalnizca
 * `personnel.person.update` izni olan kullanici yazar. Ilk siradaki sicil esas sicildir; sira
 * sunucudadir ve kart ile liste onu izler.
 */
export const employmentOrderApi = {
  /** Kisinin aktif sicillerinin tamamini verilen siraya koyar. */
  arrange: async (personId: string, registryCodes: string[]): Promise<void> => {
    await apiClient.put(path(personId), { registryCodes });
  },

  /** Elle sirayi kaldirir; varsayilan kural (ise giris tarihi en eski aktif sicil) gecerli olur. */
  reset: async (personId: string): Promise<void> => {
    await apiClient.delete(path(personId));
  },
};
