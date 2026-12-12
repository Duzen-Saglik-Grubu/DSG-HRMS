// Kalite guvence olcutleri K1–K6'yi bir donem icin hesaplar (#496, B-03; MAN.8 YAKLASIM §2.5).
//
// T1 modul sonu denetiminde (09.12.2026) K1–K6 dort hafta olculmemisti; olcum denetimde elle
// yapildi. Betik durum raporunun §3'une girdi verir (MAN.2 YAKLASIM §2.5). Yalnizca OKUR: gh ile
// GitHub'dan veri ceker, hicbir sey yazmaz.
//
//   K2, K3, K4, K5: GitHub verisinden hesaplanir.
//   K1, K6: yargi ister (bulgu ↔ issue eslesmesi; hatanin urun hatasi ve insanca bulunmus olmasi).
//           Betik adaylari listeler; deger raporda elle yazilir.
//
// Kullanim:
//   node .github/scripts/qa-metrics.mjs --since 2026-12-09 --until 2026-12-31
//   node .github/scripts/qa-metrics.mjs --self-test

import { execFileSync } from 'node:child_process';

const DAY = 24 * 3600 * 1000;
const NOT_GREEN = new Set(['failure', 'cancelled', 'timed_out', 'startup_failure', 'action_required']);

// --- Saf hesaplar (oz sinamada sinanir) ---

export function median(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// K2: planli tarihli is, sureyi plan tarihinden sayar (#496, B-03: #386 TLS adimi planli tarihi
// bekledi ve 19 gun "acik" gorundu). Govdede "Planlı tarih: GG.AA.YYYY" satiri aranir.
export function plannedDate(body) {
  const m = (body || '').match(/Planl[ıi] tarih\s*:\s*\**\s*(\d{2})\.(\d{2})\.(\d{4})/i);
  return m ? new Date(`${m[3]}-${m[2]}-${m[1]}T00:00:00Z`) : null;
}

export function auditIssueDurations(issues) {
  const closed = [];
  let open = 0;
  for (const i of issues) {
    if (!i.closedAt) { open++; continue; }
    const planned = plannedDate(i.body);
    const created = new Date(i.createdAt);
    const start = planned && planned > created ? planned : created;
    closed.push({ number: i.number, days: Math.max(0, (new Date(i.closedAt) - start) / DAY), planned: Boolean(planned) });
  }
  const days = closed.map((c) => c.days);
  const longest = closed.reduce((a, c) => (!a || c.days > a.days ? c : a), null);
  return { closed: closed.length, open, median: median(days), longest };
}

// K3: runs eski → yeni; kirmizi olay ardisik yesil olmayan calismalardir.
export function redEvents(runs) {
  const sorted = [...runs].filter((r) => r.conclusion).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const events = [];
  let current = null;
  for (const r of sorted) {
    if (NOT_GREEN.has(r.conclusion)) {
      if (!current) current = { start: r.createdAt, runs: 0, end: null };
      current.runs++;
    } else if (r.conclusion === 'success' && current) {
      current.end = r.updatedAt;
      current.hours = (new Date(r.updatedAt) - new Date(current.start)) / 3600000;
      events.push(current);
      current = null;
    }
  }
  if (current) events.push(current);
  const success = sorted.filter((r) => r.conclusion === 'success').length;
  return { total: sorted.length, success, rate: sorted.length ? success / sorted.length : null, events };
}

// K4: PR dalinin ilk ci.yml calismasinin ilk denemesi. runs: o dalin calismalari.
export function firstRunPassed(runs, firstAttemptConclusion) {
  const first = [...runs].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
  if (!first) return null;
  return (first.attempt > 1 ? firstAttemptConclusion : first.conclusion) === 'success';
}

// K5 (a): birlestirmeden onceki son calisma basarili ve birlestirmeden once bitmis olmali.
export function mergedGreen(runs, mergedAt) {
  const merged = new Date(mergedAt);
  const before = runs.filter((r) => new Date(r.createdAt) <= merged)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const last = before[0];
  return Boolean(last && last.conclusion === 'success' && new Date(last.updatedAt) <= merged);
}

// K5 (b): onay yorumu birlestirmeden once (duzenlenen yorumun zamani son duzenlemedir, B-05).
export function approvedBefore(comments, mergedAt) {
  const merged = new Date(mergedAt);
  return comments.some((c) => /onayl[ıi]yorum/i.test(c.body || '') &&
    new Date(c.updated_at && c.updated_at > c.created_at ? c.updated_at : c.created_at) <= merged);
}

// --- Oz sinama ---

function selfTest() {
  let failed = 0;
  const check = (name, actual, expected) => {
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (!ok) failed++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` (beklenen ${JSON.stringify(expected)}, gelen ${JSON.stringify(actual)})`}`);
  };
  check('medyan tek', median([3, 1, 2]), 2);
  check('medyan cift', median([1, 2, 3, 4]), 2.5);
  check('planli tarih okunur', plannedDate('Planlı tarih: 01.12.2026')?.toISOString(), '2026-12-01T00:00:00.000Z');
  // Gercek: #386 12.11'de acildi, TLS adimi planli tarihi (01.12) bekledi, 01.12'de kapandi.
  const k2 = auditIssueDurations([
    { number: 386, createdAt: '2026-11-12T10:00:00Z', closedAt: '2026-12-01T10:00:00Z', body: 'Planlı tarih: 01.12.2026' },
    { number: 1, createdAt: '2026-11-12T10:00:00Z', closedAt: '2026-11-13T10:00:00Z', body: '' },
    { number: 2, createdAt: '2026-11-12T10:00:00Z', closedAt: null, body: '' },
  ]);
  check('K2: planli is plan tarihinden sayilir (gercek: #386)', [k2.closed, k2.open, k2.longest.number, Math.round(k2.longest.days * 100) / 100], [2, 1, 1, 1]);
  const k3 = redEvents([
    { conclusion: 'success', createdAt: '2026-12-11T10:00:00Z', updatedAt: '2026-12-11T10:20:00Z' },
    { conclusion: 'failure', createdAt: '2026-12-11T20:11:53Z', updatedAt: '2026-12-11T20:30:00Z' },
    { conclusion: 'cancelled', createdAt: '2026-12-11T21:00:00Z', updatedAt: '2026-12-11T21:05:00Z' },
    { conclusion: 'success', createdAt: '2026-12-11T23:00:00Z', updatedAt: '2026-12-11T23:11:53Z' },
  ]);
  check('K3: ardisik kirmizi tek olay, yesile donus 3 sa (gercek: #513)', [k3.events.length, k3.events[0].runs, k3.events[0].hours], [1, 2, 3]);
  check('K3: basari orani', k3.rate, 0.5);
  check('K3: bitmemis olay acik kalir', redEvents([{ conclusion: 'failure', createdAt: '2026-12-11T20:00:00Z' }]).events[0].end, null);
  check('K4: yeniden calistirilan ilk calismada ilk deneme esas',
    firstRunPassed([{ createdAt: '2026-12-11T10:00:00Z', attempt: 2, conclusion: 'success' }], 'failure'), false);
  check('K4: ilk deneme basarili', firstRunPassed([{ createdAt: '2026-12-11T10:00:00Z', attempt: 1, conclusion: 'success' }]), true);
  check('K5a: birlestirmeden sonra biten calisma kirmizi sayilir',
    mergedGreen([{ createdAt: '2026-12-11T10:00:00Z', updatedAt: '2026-12-11T10:30:00Z', conclusion: 'success' }], '2026-12-11T10:10:00Z'), false);
  check('K5a: bitmis basarili calisma', mergedGreen([{ createdAt: '2026-12-11T10:00:00Z', updatedAt: '2026-12-11T10:30:00Z', conclusion: 'success' }], '2026-12-11T11:00:00Z'), true);
  check('K5b: duzenlenen onay birlestirmeden sonraysa sayilmaz',
    approvedBefore([{ body: 'İnceledim ve onaylıyorum.', created_at: '2026-12-11T10:00:00Z', updated_at: '2026-12-11T12:00:00Z' }], '2026-12-11T11:00:00Z'), false);
  return failed;
}

// --- GitHub'dan okuma ---

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
}
function ghApiAll(path) {
  const out = gh(['api', '--paginate', path]);
  // --paginate dizi sayfalarini art arda yazar ("][") ya da nesneleri ("}{").
  return JSON.parse(`[${out.trim().replace(/\]\s*\[/g, ',').replace(/^\[|\]$/g, '')}]`);
}
function repo() {
  return gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']).trim();
}

function pct(x) { return x === null ? '—' : `%${(x * 100).toFixed(0)}`; }
function days(x) { return x === null || x === undefined ? '—' : `${x.toFixed(2).replace('.', ',')} gün`; }

function measure(since, until) {
  const R = repo();
  const inPeriod = (t) => t && t.slice(0, 10) >= since && t.slice(0, 10) <= until;
  const lines = [];

  // K1 ve K2
  const audit = JSON.parse(gh(['issue', 'list', '--repo', R, '--state', 'all', '--limit', '500',
    '--search', 'in:body "Denetim maddesi"', '--json', 'number,title,state,createdAt,closedAt,body']));
  const auditPeriod = audit.filter((i) => inPeriod(i.createdAt) || (i.closedAt && inPeriod(i.closedAt)) || !i.closedAt);
  const k2 = auditIssueDurations(auditPeriod);
  lines.push(`| K1 | Denetim bulgusu takip oranı | elle: raporun iş planı tablosu ↔ issue/karar. Dönemde denetimden doğan ${audit.filter((i) => inPeriod(i.createdAt)).length} issue | %100 |`);
  lines.push(`| K2 | Denetim issue'su kapanma süresi | medyan ${days(k2.median)}, en uzun ${k2.longest ? `${days(k2.longest.days)} (#${k2.longest.number})` : '—'}; ${k2.closed} kapalı, ${k2.open} açık | medyan ≤ 7 gün |`);

  // K3
  const runs = ghApiAll(`repos/${R}/actions/workflows/ci.yml/runs?branch=main&event=push&created=${since}..${until}&per_page=100`)
    .flatMap((p) => p.workflow_runs || []).map((r) => ({ conclusion: r.conclusion, createdAt: r.created_at, updatedAt: r.updated_at }));
  const k3 = redEvents(runs);
  const longestRed = k3.events.reduce((m, e) => Math.max(m, e.hours ?? Infinity), 0);
  lines.push(`| K3 | \`main\` CI başarı oranı | ${pct(k3.rate)} (${k3.success}/${k3.total}); ${k3.events.length} kırmızı olay${k3.events.length ? `, en uzun yeşile dönüş ${Number.isFinite(longestRed) ? `${longestRed.toFixed(1).replace('.', ',')} sa` : 'sürüyor'}` : ''} | ≥ %90; ≤ 24 sa |`);

  // K4 ve K5
  const prs = JSON.parse(gh(['pr', 'list', '--repo', R, '--state', 'merged', '--limit', '500',
    '--search', `merged:${since}..${until}`, '--json', 'number,headRefName,mergedAt']));
  let firstPass = 0, firstKnown = 0, redMerge = [], approved = 0;
  for (const pr of prs) {
    const prRuns = ghApiAll(`repos/${R}/actions/workflows/ci.yml/runs?event=pull_request&branch=${encodeURIComponent(pr.headRefName)}&per_page=100`)
      .flatMap((p) => p.workflow_runs || [])
      .map((r) => ({ id: r.id, attempt: r.run_attempt, conclusion: r.conclusion, createdAt: r.created_at, updatedAt: r.updated_at }));
    const first = [...prRuns].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
    let firstAttempt = null;
    if (first && first.attempt > 1) {
      firstAttempt = JSON.parse(gh(['api', `repos/${R}/actions/runs/${first.id}/attempts/1`])).conclusion;
    }
    const passed = firstRunPassed(prRuns, firstAttempt);
    if (passed !== null) { firstKnown++; if (passed) firstPass++; }
    if (!mergedGreen(prRuns, pr.mergedAt)) redMerge.push(pr.number);
    const comments = ghApiAll(`repos/${R}/issues/${pr.number}/comments?per_page=100`);
    if (approvedBefore(comments, pr.mergedAt)) approved++;
  }
  lines.push(`| K4 | PR'da ilk çalıştırmada geçme | ${pct(firstKnown ? firstPass / firstKnown : null)} (${firstPass}/${firstKnown}) | ≥ %90 |`);
  lines.push(`| K5 | Birleştirme disiplini | (a) ${redMerge.length}${redMerge.length ? ` (${redMerge.map((n) => '#' + n).join(', ')})` : ''}; (b) ${pct(prs.length ? approved / prs.length : null)} (${approved}/${prs.length}) | (a) 0; (b) %100 |`);

  // K6 adaylari
  const bugs = JSON.parse(gh(['issue', 'list', '--repo', R, '--state', 'all', '--limit', '500', '--label', 'tur:hata',
    '--json', 'number,title,createdAt'])).filter((i) => inPeriod(i.createdAt) && !/main (kırmızı|doğrulanmadı)/i.test(i.title));
  lines.push(`| K6 | Kaçan hata | elle: adaylar ${bugs.map((b) => '#' + b.number).join(', ') || 'yok'} (\`main\` kırmızısı hariç \`tur:hata\`) | kabul sonrası 30 günde 0 |`);

  console.log(`Dönem: ${since} – ${until} · Yöntem: \`node .github/scripts/qa-metrics.mjs --since ${since} --until ${until}\`\n`);
  console.log('| # | Ölçüt | Değer | Hedef |');
  console.log('|---|---|---|---|');
  for (const l of lines) console.log(l);
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) {
  process.exit(selfTest() ? 1 : 0);
}
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const since = arg('--since');
const until = arg('--until') || new Date().toISOString().slice(0, 10);
if (!since || !/^\d{4}-\d{2}-\d{2}$/.test(since) || !/^\d{4}-\d{2}-\d{2}$/.test(until)) {
  console.error('Kullanim: node .github/scripts/qa-metrics.mjs --since YYYY-AA-GG [--until YYYY-AA-GG] | --self-test');
  process.exit(2);
}
if (selfTest()) { console.error('Oz sinama basarisiz.'); process.exit(1); }
console.log('');
measure(since, until);
