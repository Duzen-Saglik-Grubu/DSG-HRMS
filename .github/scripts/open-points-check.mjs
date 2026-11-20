// YAKLASIM belgelerindeki "Acik noktalar" tablolari (#408).
//
// T1 gelistirme sonu denetiminde (#392) yedi YAKLASIM belgesinde icerik bayatti: dayandigi
// issue'lar kapanmis satirlar hala "Acik" gorunuyordu. Tarih denetimi (#214) icerik bayatligini
// gormez. Elle yapilan deneme taramasi "acik varsa CI duser" gibi cumleleri de durum sandi
// (yanlis pozitif); bu yuzden once durum hucresinin bicimi sabitlenir.
//
// Bicim (MAN.6 YAKLASIM §2.4):
//   - Tablonun son sutunu "Durum"dur.
//   - Durum hucresi bir anahtar sozcukle baslar:
//       acik:   "Açık", "⚠️ Kısmen", "İzleniyor"
//       kapali: "✅ Kapandı", "Kabul edildi"
//   - Acik durumda anahtar sozcugu dayanilan issue'lar izleyebilir: "Açık (#72)" veya
//     "⚠️ Kısmen (#42, #189)". Parantezde yalnizca issue numarasi olur. Aciklama ": " ile gelir.
//
// Iki kip:
//   node .github/scripts/open-points-check.mjs           bicim denetimi (PR'da; ag kullanmaz)
//   node .github/scripts/open-points-check.mjs --sweep [--dry-run]
//     zamanlanmis tarama (main-health-sweep.yml): dayandigi issue'larin HEPSI kapanmis acik
//     satirlari bulur; tek bir [GOREV] issue'su acar ya da acik olanin govdesini gunceller.
//     Ayni bulgu kumesi ikinci kez yazilmaz. PR'lari engellemez.
// Iki kipte de kural once kendini sinar.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const OPEN = ['Açık', '⚠️ Kısmen', 'İzleniyor'];
export const CLOSED = ['✅ Kapandı', 'Kabul edildi'];
const KW = (list) => list.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const OPEN_CELL = new RegExp(`^(${KW(OPEN)})( \\((#\\d+(?:, #\\d+)*)\\))?(: .+)?$`, 'u');
const CLOSED_CELL = new RegExp(`^(${KW(CLOSED)})( \\(.+?\\))?(: .+)?$`, 'u');
// Yalnizca bolum basligi ("## 8. Açık noktalar"); bu kurali anlatan "### 2.4 ... Açık noktalar tablosu" sayilmaz.
const HEADING = /^(#{2,4}) (\d+\. )?Açık noktalar\s*$/u;

export const SWEEP_TITLE = "[GÖREV] YAKLAŞIM açık noktaları kapanmış issue'lara dayanıyor";
const MARKER = (digest) => `<!-- acik-nokta-taramasi: ${digest} -->`;

/** Tablo satirini hucrelere boler; ters tirnak icindeki ve kacisli "|" bolmez. */
export function splitRow(line) {
  const cells = [];
  let cur = '', code = false;
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '\\' && body[i + 1] === '|') { cur += '|'; i++; continue; }
    if (c === '`') code = !code;
    if (c === '|' && !code) { cells.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

/** Durum hucresini cozer: { state: 'open'|'closed', refs: number[] } ya da null (bicim disi). */
export function parseStatus(cell) {
  const o = OPEN_CELL.exec(cell);
  if (o) return { state: 'open', refs: o[3] ? o[3].split(', ').map((r) => Number(r.slice(1))) : [] };
  if (CLOSED_CELL.test(cell)) return { state: 'closed', refs: [] };
  return null;
}

/**
 * Belgedeki "Acik noktalar" tablolarini okur.
 * @returns {{ tables: number, rows: { line: number, id: string, state: string, refs: number[] }[], problems: string[] }}
 */
export function readOpenPoints(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const rows = [], problems = [];
  let tables = 0;
  for (let i = 0; i < lines.length; i++) {
    const h = HEADING.exec(lines[i]);
    if (!h) continue;
    let j = i + 1;
    while (j < lines.length && !lines[j].startsWith('|') && !/^#{1,4} /.test(lines[j])) j++;
    if (j >= lines.length || !lines[j].startsWith('|')) {
      problems.push(`${i + 1}. satır: "Açık noktalar" başlığının altında tablo yok`);
      continue;
    }
    tables++;
    const header = splitRow(lines[j]);
    if (header[header.length - 1] !== 'Durum') {
      problems.push(`${j + 1}. satır: tablonun son sütunu "Durum" olmalı ("${header[header.length - 1]}")`);
    }
    for (let k = j + 2; k < lines.length && lines[k].startsWith('|'); k++) {
      const cells = splitRow(lines[k]);
      if (cells.length !== header.length) {
        problems.push(`${k + 1}. satır: ${cells.length} hücre, başlıkta ${header.length}`);
        continue;
      }
      const status = parseStatus(cells[cells.length - 1]);
      if (!status) {
        problems.push(`${k + 1}. satır: durum "${OPEN.concat(CLOSED).join('", "')}" ile başlamalı; açık durumda parantezde yalnızca issue numarası olur ("Açık (#72): …")`);
        continue;
      }
      rows.push({ line: k + 1, id: cells[0].replace(/[*~`]/g, '').slice(0, 60), ...status });
    }
  }
  return { tables, rows, problems };
}

/** Dayandigi issue'larin hepsi kapanmis acik satirlar. */
export function staleRows(rows, isClosed) {
  return rows.filter((r) => r.state === 'open' && r.refs.length > 0 && r.refs.every(isClosed));
}

/**
 * Bulgu issue'su icin yapilacak is. Tek issue tutulur; ayni bulgu kumesi ikinci kez yazilmaz.
 * @param {{ file: string, id: string, line: number, refs: number[] }[]} findings
 * @param {{ number: number, title: string, body?: string }[]} openIssues
 */
export function planIssue(findings, openIssues) {
  if (findings.length === 0) return { action: 'none' };
  const keys = findings.map((f) => `${f.file}#${f.id}#${f.refs.join(',')}`).sort();
  const digest = createHash('sha256').update(keys.join('\n')).digest('hex').slice(0, 16);
  const list = findings.map((f) => `- [ ] \`${f.file}\` ${f.line}. satır, nokta **${f.id}**: dayandığı ${f.refs.map((r) => `#${r}`).join(', ')} kapalı`).join('\n');
  const body = [
    '### İş türü', '', 'Doküman', '',
    '### Ne yapılacak?', '',
    'Zamanlanmış tarama (`open-points-check.mjs --sweep`), dayandığı issue\'ların hepsi kapanmış ama durumu hâlâ açık olan satırlar buldu:', '',
    list, '',
    'Her satır için: nokta gerçekten kapandıysa durum `✅ Kapandı (…): …` yapılır; açık kalıyorsa izleyen açık issue parantezde yazılır ya da parantez kaldırılır.', '',
    '### Neden?', '',
    'YAKLAŞIM tablolarında içerik bayatlığı (#408; T1 geliştirme sonu denetimi A-13, #392). Biçim: MAN.6 YAKLAŞIM §2.4.', '',
    '### Tamamlanma kriterleri', '',
    '- [ ] Listelenen satırların durumu güncellendi',
    '- [ ] Sonraki taramada bu satırlar yeniden bulunmadı', '',
    '### İlgili 33061 süreci', '', 'MAN.6 — Bilgi yönetimi', '',
    MARKER(digest),
  ].join('\n');
  const existing = openIssues.find((i) => i.title === SWEEP_TITLE);
  if (existing) {
    if ((existing.body ?? '').includes(MARKER(digest))) return { action: 'none', number: existing.number };
    return { action: 'edit', number: existing.number, body };
  }
  return { action: 'create', body };
}

function selfTest() {
  const doc = [
    '## 8. Açık noktalar', '',
    '| # | Konu | Durum |', '|---|---|---|',
    '| 1 | a | ✅ Kapandı (14.10.2026, #214): harita 0.5 |',
    '| 2 | b `x|y` | Açık (#72): envanter |',
    '| 3 | c | ⚠️ Kısmen (#42, #189) |',
    '| 4 | d | Açık |',
    '| 5 | e | Kabul edildi (`KR-055`): bilinçli |',
    '| 6 | f | İzleniyor: 7 etiketin 7\'si |',
  ].join('\n');
  const ok = readOpenPoints(doc);
  const bad = (row, header = '| # | Konu | Durum |') => readOpenPoints(['## 7. Açık noktalar', header, '|---|---|---|', row].join('\n')).problems.length;
  const closed = new Set([214, 42, 189]);
  const stale = staleRows(ok.rows, (n) => closed.has(n)).map((r) => r.id);
  const f = [{ file: 'a.md', id: '3', line: 9, refs: [42, 189] }];
  const created = planIssue(f, []);
  const same = planIssue(f, [{ number: 9, title: SWEEP_TITLE, body: created.body }]);
  const changed = planIssue([{ ...f[0], refs: [42] }], [{ number: 9, title: SWEEP_TITLE, body: created.body }]);
  const checks = [
    ['gecerli tablo: 6 satir, sorun yok', ok.problems.length === 0 && ok.rows.length === 6],
    ['ters tirnaktaki | hucre bolmez', ok.rows[1]?.refs.join() === '72'],
    ['bayat: yalnizca butun dayanaklari kapali acik satir', stale.join() === '3'],
    ['dayanaksiz acik satir bayat sayilmaz', !stale.includes('4')],
    ['cumle durum sayilmaz ("Açık varsa CI düşer")', bad('| 1 | a | Açık varsa CI düşer |') === 1],
    ['acik durumda parantezde issue disi bir sey', bad('| 1 | a | Açık (MAN.8 Ek A, A-15) |') === 1],
    ['anahtar sozcuksuz durum', bad('| 1 | a | Riskle izleniyor |') === 1],
    ['son sutun Durum degil', bad('| 1 | a | ✅ Kapandı |', '| # | Konu | Bağlantı |') === 1],
    ['basligin altinda tablo yok', readOpenPoints('## 8. Açık noktalar\n\nyok\n\n## 9. Diger').problems.length === 1],
    ['kurali anlatan baslik tablo sayilmaz', readOpenPoints('### 2.4 YAKLAŞIM belgelerinde "Açık noktalar" tablosu\n\n| A | B |\n|---|---|\n| x | y |').tables === 0],
    ['bulgu yoksa issue acilmaz', planIssue([], []).action === 'none'],
    ['bulgu varsa ve issue yoksa acilir', created.action === 'create'],
    ['ayni bulgu kumesi ikinci kez yazilmaz', same.action === 'none' && same.number === 9],
    ['degisen bulgu mevcut issue\'yu gunceller', changed.action === 'edit' && changed.number === 9],
  ];
  const failed = checks.filter(([, pass]) => !pass);
  for (const [name] of failed) console.error(`  ✗ öz sınama: ${name}`);
  return failed.length === 0;
}

function yaklasimFiles(root) {
  const dir = join(root, 'docs', '33061');
  return readdirSync(dir)
    .map((d) => join(dir, d, 'YAKLASIM.md'))
    .filter((p) => existsSync(p))
    .map((p) => p.replace(/\\/g, '/'));
}

{
  if (!selfTest()) {
    console.error('✗ Açık noktalar kuralı kendi sınamasını geçemedi');
    process.exit(1);
  }
  const SWEEP = process.argv.includes('--sweep');
  const DRY_RUN = process.argv.includes('--dry-run');
  const all = [];
  let tables = 0, failures = 0;
  for (const file of yaklasimFiles('.')) {
    const r = readOpenPoints(readFileSync(file, 'utf8'));
    tables += r.tables;
    for (const p of r.problems) { failures++; console.error(`✗ ${file}: ${p} (MAN.6 YAKLAŞIM §2.4; #408)`); }
    for (const row of r.rows) all.push({ file, ...row });
  }
  if (tables === 0) { console.error('✗ Hiç "Açık noktalar" tablosu bulunamadı; başlık değişmiş olabilir'); process.exit(1); }

  if (!SWEEP) {
    if (failures) process.exit(1);
    const open = all.filter((r) => r.state === 'open').length;
    console.log(`✓ Açık noktalar biçimde (${tables} tablo, ${all.length} satır, ${open} açık)`);
    process.exit(0);
  }

  // Tarama: bicim sorunlari PR'da yakalanir; burada yalnizca uyari.
  const REPO = process.env.GITHUB_REPOSITORY
    ?? execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' }).trim();
  const api = (path) => JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  const state = new Map();
  const isClosed = (n) => {
    if (!state.has(n)) state.set(n, api(`repos/${REPO}/issues/${n}`).state);
    return state.get(n) === 'closed';
  };
  const findings = staleRows(all, isClosed);
  for (const f of findings) console.log(`Bayat: ${f.file}:${f.line} nokta ${f.id} (${f.refs.map((r) => `#${r}`).join(', ')} kapalı)`);
  const refsOpen = all.filter((r) => r.state === 'open' && r.refs.length).length;
  console.log(`${all.length} satır, ${refsOpen} açık satırın dayanağı sorgulandı, ${findings.length} bayat.`);
  if (DRY_RUN) process.exit(0);

  const openIssues = api(`repos/${REPO}/issues?state=open&labels=tur:dokuman&per_page=100`);
  const plan = planIssue(findings, openIssues);
  if (plan.action === 'create') {
    const url = execFileSync('gh', ['issue', 'create', '--repo', REPO, '--title', SWEEP_TITLE, '--body', plan.body,
      '--label', 'tur:dokuman', '--label', 'surec:MAN.6', '--label', 'oncelik:dusuk',
      '--milestone', 'SK — Süreç ve Kalite (sürekli)'], { encoding: 'utf8' }).trim();
    console.log(`Kayıt açıldı: ${url}`);
  } else if (plan.action === 'edit') {
    execFileSync('gh', ['issue', 'edit', String(plan.number), '--repo', REPO, '--body', plan.body]);
    console.log(`Kayıt güncellendi: #${plan.number}`);
  } else if (plan.number) {
    console.log(`Kayıt değişmedi: #${plan.number}`);
  }
}
