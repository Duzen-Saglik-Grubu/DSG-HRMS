// Hata kayitlarinda hedef cozum suresi (#496, C-09; TEC.13 YAKLASIM §2.1, KR-160).
//
// Ucuncu denetimde de oncelik basina hedef sure yoktu; urun hatasi ortancasi 1,9 sa'ten 11,7 sa'e
// cikti ve kapanma sureleri degerlendirilemiyordu. Hedefler (KR-160):
//   oncelik:yuksek  1 is gunu  (main kirmizisi ve guvenlik acigi dahil)
//   oncelik:orta    5 is gunu
//   oncelik:dusuk   bir sonraki modul sonu denetimine kadar (burada sayilmaz; denetimde bakilir)
// Is gunu Pazartesi–Cuma; resmi tatiller sayilmaz (yaklasik). Sure kaydin acilisindan baslar.
//
// Betik yalnizca OKUR; issue acmaz, yorum yazmaz. Suresi asan acik kayit is akisi uyarisi ve
// calisma ozeti olur (main-health-sweep.yml, 6 saatte bir).
//
// Kullanim:
//   node .github/scripts/resolution-target-check.mjs            acik kayitlari tarar
//   node .github/scripts/resolution-target-check.mjs --self-test

import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

export const TARGET_WORKDAYS = { 'oncelik:yuksek': 1, 'oncelik:orta': 5 };

// Baslangictan itibaren n is gunu sonrasi (ayni saat). Hafta sonuna dusen baslangic, bir sonraki
// is gununun basindan sayilir.
export function addWorkdays(start, n) {
  const d = new Date(start);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6) {
    d.setUTCDate(d.getUTCDate() + 1);
    d.setUTCHours(0, 0, 0, 0);
  }
  let left = n;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) left--;
  }
  return d;
}

export function overdue(issues, now) {
  const out = [];
  for (const i of issues) {
    const labels = i.labels.map((l) => l.name || l);
    const priority = Object.keys(TARGET_WORKDAYS).find((p) => labels.includes(p));
    if (!priority) continue;
    const deadline = addWorkdays(i.createdAt, TARGET_WORKDAYS[priority]);
    if (new Date(now) > deadline) out.push({ number: i.number, title: i.title, priority, deadline });
  }
  return out;
}

function selfTest() {
  let failed = 0;
  const check = (name, actual, expected) => {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (!ok) failed++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` (beklenen ${JSON.stringify(expected)}, gelen ${JSON.stringify(actual)})`}`);
  };
  // Gercek: #513 Cuma 11.12.2026 20:11 UTC'de acildi, oncelik:yuksek.
  check('Cuma + 1 is gunu = Pazartesi (gercek: #513)', addWorkdays('2026-12-11T20:11:53Z', 1).toISOString(), '2026-12-14T20:11:53.000Z');
  check('Cumartesi acilan kayit Pazartesi basindan sayilir', addWorkdays('2026-12-12T10:00:00Z', 1).toISOString(), '2026-12-15T00:00:00.000Z');
  check('Pazartesi + 5 is gunu = sonraki Pazartesi', addWorkdays('2026-12-07T09:00:00Z', 5).toISOString(), '2026-12-14T09:00:00.000Z');
  const issues = [
    { number: 513, title: '[HATA] main kırmızı: CI', labels: [{ name: 'oncelik:yuksek' }], createdAt: '2026-12-11T20:11:53Z' },
    { number: 2, title: 'orta', labels: [{ name: 'oncelik:orta' }], createdAt: '2026-12-11T20:11:53Z' },
    { number: 3, title: 'dusuk', labels: [{ name: 'oncelik:dusuk' }], createdAt: '2026-01-01T00:00:00Z' },
  ];
  check('NEGATIF: suresi asan yuksek oncelikli kayit yakalanir', overdue(issues, '2026-12-15T08:00:00Z').map((o) => o.number), [513]);
  check('sure icindeki kayit yakalanmaz', overdue(issues, '2026-12-14T10:00:00Z').map((o) => o.number), []);
  check('dusuk oncelik burada sayilmaz', overdue(issues, '2027-06-01T00:00:00Z').map((o) => o.number), [513, 2]);
  return failed;
}

if (selfTest()) {
  console.error('Oz sinama basarisiz.');
  process.exit(1);
}
if (process.argv.includes('--self-test')) process.exit(0);

const issues = JSON.parse(execFileSync('gh', ['issue', 'list', '--state', 'open', '--label', 'tur:hata', '--limit', '500',
  '--json', 'number,title,labels,createdAt'], { encoding: 'utf8' }));
const late = overdue(issues, new Date());
const fmt = (d) => d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
if (!late.length) {
  console.log(`✓ Hedef çözüm süresi: ${issues.length} açık hata kaydının hiçbiri süresini aşmadı (KR-160)`);
} else {
  for (const o of late) {
    console.log(`::warning::#${o.number} hedef çözüm süresini aştı (${o.priority}, hedef ${fmt(o.deadline)}): ${o.title}`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
      '### Hedef çözüm süresini aşan açık hata kayıtları (KR-160)', '',
      '| Kayıt | Öncelik | Hedef |', '|---|---|---|',
      ...late.map((o) => `| #${o.number} ${o.title.replace(/\|/g, '/')} | ${o.priority} | ${fmt(o.deadline)} |`), '',
    ].join('\n'));
  }
}
