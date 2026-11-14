// Hata kaydi etiketleri (#393, T1 denetimi YB-09).
//
// TEC.13 YAKLASIM her [HATA] kaydinda "surec:TEC.13" ve bir "oncelik:" etiketi ister. Kural
// yaziliydi, denetlenmiyordu: T1'de dort hata kaydinda eksikti ve denetimde elle duzeltildi.
// "Hata kaydi etiketleri" is akisi bu modulu require ile yukler; issue-labels-test.mjs ayni
// modulu sinar.

'use strict';

// Sablondaki "Siddet" secenegi -> oncelik etiketi (03-bug.yml).
const SEVERITY = [
  [/^Kritik\b/, 'oncelik:yuksek'],
  [/^Yüksek\b/, 'oncelik:yuksek'],
  [/^Orta\b/, 'oncelik:orta'],
  [/^Düşük\b/, 'oncelik:dusuk'],
];

function isBugReport({ title = '', labels = [] }) {
  return /^\[HATA\]/.test(title) || labels.includes('tur:hata');
}

// Sablonun "### Siddet" alaninin degeri; yoksa bos.
function severityOf(body) {
  const lines = (body || '').replace(/\r\n/g, '\n').split('\n');
  const i = lines.findIndex((l) => /^###\s+Şiddet\s*$/.test(l));
  if (i < 0) return '';
  return (lines.slice(i + 1).find((l) => l.trim() !== '') || '').trim();
}

// Eklenecek etiketler ve (gerekirse) issue'ya yazilacak not.
function plan({ title, body, labels = [] }) {
  if (!isBugReport({ title, labels })) return { add: [], note: null };
  const add = [];
  if (!labels.includes('surec:TEC.13')) add.push('surec:TEC.13');
  if (!labels.includes('tur:hata')) add.push('tur:hata');
  let note = null;
  if (!labels.some((l) => l.startsWith('oncelik:'))) {
    const severity = severityOf(body);
    const match = SEVERITY.find(([re]) => re.test(severity));
    if (match) add.push(match[1]);
    else note = 'Hata kaydında öncelik etiketi yok ve "Şiddet" alanı okunamadı. `oncelik:yuksek`, `oncelik:orta` veya `oncelik:dusuk` etiketlerinden biri eklenmeli (TEC.13 YAKLAŞIM; #393).';
  }
  return { add, note };
}

module.exports = { plan, severityOf, isBugReport };
