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

// --- Sinif taramasi bolumu (#491) ---
// Sablonla acilan hata kaydi "Ayni sinif baska nerede?" bolumunu tasir. Is akislarinin actigi
// kayitlarda (main kirmizi, dal koruma) sablon yoktur; acilista bir kez hatirlatilir. Bolum
// kapanmadan once govdeye ya da bir yoruma yazilir; hatayi kapatan PR'in denetimi bunu ister
// (pr-rules.cjs classScanProblems).
const CLASS_SCAN_TITLE = /^#{2,4}\s+Aynı sınıf başka nerede\?\s*$/m;

function classScanNote({ title, body, labels = [] }) {
  if (!isBugReport({ title, labels }) || CLASS_SCAN_TITLE.test((body || '').replace(/\r\n/g, '\n'))) return null;
  return [
    'Bu hata kaydında "Aynı sınıf başka nerede?" bölümü yok. Kayıt kapanmadan önce gövdeye ya da bir yoruma şu bölüm yazılır; hatayı kapatan PR\'ın denetimi üç satırı dolu ister (TEC.13 YAKLAŞIM §2.1; #491):',
    '',
    '```',
    '### Aynı sınıf başka nerede?',
    'Sınıf: <hatanın genel örüntüsü>',
    'Tarama: <komut> — <sonuç; bulunan açık örnekler>',
    'Kalıcı önlem: <lint kuralı, ortak kanca, mimari test, CI denetimi; yoksa nedeni>',
    '```',
  ].join('\n');
}

// --- Risk defteri bolumu (#489) ---
// [HATA] ve [DUZELTICI] formlari "Risk defteri" alanini zorunlu ister. Is akislarinin actigi
// ya da elle sablonsuz yazilan kayitlarda alan yoktur; acilista bir kez hatirlatilir. Kaydi
// kapatan PR'in denetimi bolumu ister (pr-rules.cjs riskLinkProblems).
const RISK_TITLE = /^#{2,4}\s+Risk defteri\s*$/m;

function isCorrectiveReport({ title = '', labels = [] }) {
  return /^\[DÜZELTİCİ\]/.test(title) || labels.includes('tur:duzeltici-faaliyet');
}

function riskNote({ title, body, labels = [] }) {
  if (!(isBugReport({ title, labels }) || isCorrectiveReport({ title, labels }))) return null;
  if (RISK_TITLE.test((body || '').replace(/\r\n/g, '\n'))) return null;
  return [
    'Bu kayıtta "Risk defteri" bölümü yok. Kayıt kapanmadan önce gövdeye ya da bir yoruma şu bölüm yazılır; kaydı kapatan PR\'ın denetimi R-NN kaydının defterde olduğunu ve bu issue\'yu andığını ister (MAN.4 YAKLAŞIM §2.5; #489):',
    '',
    '```',
    '### Risk defteri',
    'R-NN — <olay hangi riskin gerçekleşmesi; defterdeki kayda bu issue işlenir>',
    '```',
    '',
    'Risk niteliğinde değilse: `risk değil — <gerekçe>`. Defterde karşılığı yoksa risk eklenir ve numarası yazılır.',
  ].join('\n');
}

// --- Butun issue'lar: tur, surec ve milestone (K-47; CONTRIBUTING §10; #465) ---
//
// Her issue bir "tur:" ve bir "surec:" etiketi tasir ve bir milestone'a baglidir. Kural
// aliskanlikla tutuluyordu (15.10.2026'dan sonra acilan 114 issue'nun hepsinde). Acilista
// denetlenmez: sablon milestone atayamaz, is akislarinin actigi kayitlara milestone sonradan
// verilir (#438). Zamanlanmis tarama bir gunden eski acik issue'lara bakar ve eksik varsa
// bir kez not yazar (issue-metadata-sweep.mjs).
const METADATA_MARKER = '<!-- issue-metadata-check -->';
const METADATA_GRACE_MS = 24 * 60 * 60 * 1000;

function metadataProblems({ labels = [], milestone = null }) {
  const problems = [];
  if (!labels.some((l) => l.startsWith('tur:'))) problems.push('`tur:` etiketi');
  if (!labels.some((l) => l.startsWith('surec:'))) problems.push('`surec:` etiketi');
  if (!milestone) problems.push('milestone');
  return problems;
}

function metadataNote(problems) {
  return [
    METADATA_MARKER,
    `Bu issue'da eksik: ${problems.join(', ')}. Her issue bir \`tur:\` ve bir \`surec:\` etiketi taşır ve işin ait olduğu milestone'a bağlanır (CONTRIBUTING §10; #465).`,
    '',
    'Not bir kez yazılır; eksik tamamlanınca ayrıca işlem gerekmez.',
  ].join('\n');
}

module.exports = { plan, classScanNote, riskNote, severityOf, isBugReport, metadataProblems, metadataNote, METADATA_MARKER, METADATA_GRACE_MS };
