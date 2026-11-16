/** Iki parcayi " / " ile birlestirir; ikisi de yoksa bos isareti. */
export function joinParts(first: string | null, second: string | null): string {
  const parts = [first, second].filter((part): part is string => Boolean(part?.trim()));
  return parts.length > 0 ? parts.join(' / ') : '—';
}

/** Tarihi gun.ay.yil bicimine cevirir; tarih yoksa bos isareti. */
export function displayDate(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  const [year, month, day] = value.slice(0, 10).split('-');
  return year && month && day ? `${day}.${month}.${year}` : value;
}

/** `5321234567` -> `532 123 45 67`; baska bicimdeki deger oldugu gibi kalir. */
export function displayMobilePhone(value: string): string {
  const match = /^(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(value);
  return match ? match.slice(1).join(' ') : value;
}
