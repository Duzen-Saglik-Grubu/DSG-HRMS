// Proje plani hedef tarihleri (MAN.2, MAN.1; #489).
//
// T1'de kabul hedefi (23-27.11.2026) gecti, plan ancak 10 gun sonra guncellendi; iki ertelemenin
// (KR-151, KR-152) nedeni tek cumleydi ve takvim riski (R-15) Ust Yonetim'e gec ulasti (T1 modul
// sonu denetimi A-02). Hedef tarihin gectigini fark eden bir denetim yoktu. Kabul adayi
// (v0.3.0-rc.1, 18.11) oturum tarihi IK ile kesinlesmeden etiketlenmisti (alinan ders D-09).
//
// Bicim (MAN.2 YAKLASIM §2.4): plan §5.2'de bir satirin hedefi kalin yazilir ve tarih tasir:
//   **Kabul hedefi: 23–27.11.2026 haftası**    (aralikta bitis gunu sayilir)
//   **Kabul oturumu: 08.12.2026 15:00**
// Etiket "hedefi" ya da "oturumu" ile biter. Onceki hedefler duz metinle yazilir; yalnizca kalin
// olan guncel hedeftir. Durumu "✅" ya da "**Kabul edildi" ile baslayan satir tamamlanmistir.
//
// Iki kip:
//   node .github/scripts/plan-target-check.mjs           bicim denetimi (PR'da; ag kullanmaz)
//     - kalin hedef ifadesi tarih tasir;
//     - kabulu bekleyen aday etiketi (vX.Y.0-rc.N var, vX.Y.0 yok) varsa §5.2'de o surumun
//       satirinda "**Kabul oturumu: <tarih>**" yazilidir (D-09).
//   node .github/scripts/plan-target-check.mjs --sweep [--dry-run]
//     zamanlanmis tarama (main-health-sweep.yml): tamamlanmamis ve hedef tarihi gecmis satir
//     icin tek bir [GOREV] issue'su acar ya da acik olanin govdesini gunceller. Ayni bulgu
//     kumesi ikinci kez yazilmaz. PR'lari engellemez.
// Gecmisi yeniden sinamak icin: --at=<commit> plani o commit'ten okur, --today=YYYY-AA-GG bugunu
// ve o gune kadar olusan etiketleri belirler (yalnizca --dry-run ya da PR kipiyle).
// Iki kipte de kural once kendini sinar.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const PLAN = 'docs/33061/MAN.1-proje-planlama/proje-plani.md';
export const SWEEP_TITLE = '[GÖREV] Proje planında hedef tarihi geçmiş satır';
const MARKER = (digest) => `<!-- plan-hedef-taramasi: ${digest} -->`;
const TARGET = /\*\*([^*:]*?(?:hedefi|oturumu)):\s*([^*]+?)\*\*/giu;
const LOOSE = /\*\*([^*]*?\b(?:hedef|oturum)[^*]*?)\*\*/giu;
const DATE = /(\d{1,2})\.(\d{1,2})\.(\d{4})/g;

/** Tablo satirini hucrelere boler; ters tirnak icindeki "|" bolmez. */
function splitRow(line) {
  const cells = [];
  let cur = '', code = false;
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const c of body) {
    if (c === '`') code = !code;
    if (c === '|' && !code) { cells.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

/** Metindeki son tam tarih (GG.AA.YYYY), YYYY-AA-GG olarak; yoksa null. */
export function lastDate(text) {
  const all = [...text.matchAll(DATE)];
  if (!all.length) return null;
  const [, d, m, y] = all.at(-1);
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

/** Plan §5.2 tablosu: [{ line, name, status, version, done, targets: [{ label, text, end }] }]. */
export function planRows(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^### 5\.2\s/.test(l));
  if (start < 0) return null;
  const rows = [];
  let header = null;
  for (let i = start + 1; i < lines.length && !/^#{2,3} /.test(lines[i]); i++) {
    if (!lines[i].startsWith('|')) { if (header) break; continue; }
    if (!header) { header = splitRow(lines[i]); continue; }
    if (/^\|[-\s|:]+\|$/.test(lines[i])) continue;
    const [name, status = '', version = ''] = splitRow(lines[i]);
    const targets = [...status.matchAll(TARGET)].map((m) => ({ label: m[1].trim(), text: m[2].trim(), end: lastDate(m[2]) }));
    rows.push({ line: i + 1, name: name.replace(/\*/g, ''), status, version, done: /^(✅|\*\*Kabul edildi)/u.test(status.trim()), targets });
  }
  return rows;
}

/** Bicim sorunlari: tarihsiz hedef, kurala uymayan kalin hedef ifadesi. */
export function formatProblems(rows) {
  const problems = [];
  for (const r of rows) {
    for (const t of r.targets) if (!t.end) problems.push(`${r.line}. satır (${r.name}): "${t.label}: ${t.text}" tarih taşımıyor (GG.AA.YYYY)`);
    const targetTexts = new Set([...r.status.matchAll(TARGET)].map((m) => m[0]));
    for (const m of r.status.matchAll(LOOSE)) {
      if (!targetTexts.has(m[0])) problems.push(`${r.line}. satır (${r.name}): kalın "${m[1]}" hedef biçiminde değil; "**<…> hedefi: <tarih>**" ya da "**<…> oturumu: <tarih>**" yazılır, önceki hedefler düz metinle`);
    }
  }
  return problems;
}

/** Kabulu bekleyen adaylar: vX.Y.0-rc.N var, vX.Y.0 yok. */
export function pendingCandidates(tags) {
  const set = new Set(tags);
  const pending = new Set();
  for (const t of tags) {
    const m = /^(v\d+\.\d+\.0)-rc\.\d+$/.exec(t);
    if (m && !set.has(m[1])) pending.add(m[1]);
  }
  return [...pending].sort();
}

/** D-09: bekleyen adayin satirinda kabul oturumu tarihi. */
export function candidateProblems(rows, pending) {
  const problems = [];
  for (const v of pending) {
    const row = rows.find((r) => r.version.includes(`\`${v}\``));
    if (!row) { problems.push(`${v} için kabul adayı etiketlendi ama plan §5.2'de bu sürümün satırı yok`); continue; }
    if (!row.targets.some((t) => /oturumu$/iu.test(t.label) && /^Kabul/iu.test(t.label) && t.end)) {
      problems.push(`${row.line}. satır (${row.name}): ${v} için kabul adayı etiketlendi ama "**Kabul oturumu: <tarih>**" yok. Oturum tarihi aday etiketlenmeden önce İK ile kesinleşir ve plana yazılır (T1 dersi D-09, #489)`);
    }
  }
  return problems;
}

/** Tamamlanmamis ve hedef tarihi bugunden once olan satirlar. */
export function overdueRows(rows, today) {
  const out = [];
  for (const r of rows) {
    if (r.done) continue;
    for (const t of r.targets) if (t.end && t.end < today) out.push({ ...r, target: t });
  }
  return out;
}

const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/** Bulgu issue'su icin yapilacak is. Tek issue tutulur; ayni bulgu kumesi ikinci kez yazilmaz. */
export function planIssue(findings, openIssues, today) {
  if (findings.length === 0) return { action: 'none' };
  const keys = findings.map((f) => `${f.name}#${f.target.label}#${f.target.end}`).sort();
  const digest = createHash('sha256').update(keys.join('\n')).digest('hex').slice(0, 16);
  const list = findings.map((f) => `- [ ] **${f.name}** (\`${PLAN}\` ${f.line}. satır): ${f.target.label} ${f.target.text}; bitişi ${f.target.end}, ${days(f.target.end, today)} gün geçti`).join('\n');
  const body = [
    '### İş türü', '', 'Doküman', '',
    '### Ne yapılacak?', '',
    'Zamanlanmış tarama (`plan-target-check.mjs --sweep`), proje planı §5.2\'de tamamlanmamış ve hedef tarihi geçmiş satır buldu:', '',
    list, '',
    'Her satır için sapma analizi yapılır (MAN.2 YAKLAŞIM §2.4):',
    '1. **Neden:** hedef neden tutmadı (tek cümle yetmez; kimin takvimi, hangi ön koşul).',
    '2. **Etki:** sonraki modüllere ve plan varsayımlarına (§10) etkisi.',
    '3. **Risk:** R-15 (takvim) ya da ilgili risk güncellenir; bu issue kayda işlenir.',
    '4. **Karar:** yeni hedef karar defterine yazılır (`KR-NNN`) ve §5.2\'ye kalın yazılır; önceki hedef düz metne iner. Satır tamamlandıysa durumu yazılır.', '',
    '### Neden?', '',
    'T1\'de kabul hedefi geçtikten 10 gün sonra plana işlendi; ertelemelerin nedeni tek cümleydi (T1 modül sonu denetimi A-02, #489).', '',
    '### Tamamlanma kriterleri', '',
    '- [ ] Her satır için neden, etki, risk ve karar yazıldı',
    '- [ ] Plan §5.2 güncellendi; sonraki taramada bu satırlar yeniden bulunmadı', '',
    '### İlgili 33061 süreci', '', 'MAN.2 — İzleme ve kontrol', '',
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
  const plan = [
    '### 5.2 Gerçekleşen sıra', '',
    '| Aşama / modül | Durum | Sürüm |', '|---|---|---|',
    '| A1 — İskelet | ✅ Tamamlandı (12.09.2026) | `v0.1.0` |',
    '| A2 — T3 | **Kabul edildi ve kapandı** (**Kabul oturumu: 13.10.2026**) | `v0.2.0` |',
    '| A2 — T1 | **Geliştirme tamamlandı; UAT\'de**. **Kabul hedefi: 23–27.11.2026 haftası** (ilk hedef 16–20.11.2026) | `v0.3.0` (kabulde) |',
    '| A2 — T2 | **Sıradaki modül**. **Kabul oturumu: 08.12.2026 15:00** | `v0.4.0` |',
    '| A2 — T4 | İK gereksinim toplantısı bekliyor | kabul sırasıyla |', '',
    '## 6. Kaynaklar',
  ].join('\n');
  const rows = planRows(plan) ?? [];
  const late = overdueRows(rows, '2026-11-28').map((r) => r.name);
  const onTime = overdueRows(rows, '2026-11-27').map((r) => r.name);
  const badFormat = formatProblems(planRows('### 5.2 x\n\n| A | B | C |\n|---|---|---|\n| T1 | **Kabul hedefi: Kasım sonu** | x |\n| T2 | **Hedef 20.11.2026** | y |\n') ?? []);
  const f = overdueRows(rows, '2026-11-28');
  const created = planIssue(f, [], '2026-11-28');
  const same = planIssue(f, [{ number: 9, title: SWEEP_TITLE, body: created.body }], '2026-11-29');
  const changed = planIssue(overdueRows(rows, '2026-12-09'), [{ number: 9, title: SWEEP_TITLE, body: created.body }], '2026-12-09');
  const checks = [
    ['tablo: 5 satir, 2 tamamlanmis', rows.length === 5 && rows.filter((r) => r.done).length === 2],
    ['aralikta bitis gunu: 27.11', rows[2]?.targets[0]?.end === '2026-11-27'],
    ['duz metindeki onceki hedef sayilmaz', rows[2]?.targets.length === 1],
    ['bitis gunu gecince gecikmis (T1 28.11\'de bulunur)', late.join() === 'A2 — T1'],
    ['bitis gunu gecikmis sayilmaz', onTime.length === 0],
    ['tamamlanmis satirin gecmis hedefi sayilmaz', !late.includes('A2 — T3')],
    ['oturum gecince o da gecikmis', overdueRows(rows, '2026-12-09').length === 2],
    ['tarihsiz hedef ve bicimsiz kalin hedef yakalanir', badFormat.length === 2],
    ['gercek plan bicimi sorunsuz', formatProblems(rows).length === 0],
    ['bekleyen aday: rc var, surum yok', pendingCandidates(['v0.2.0-rc.5', 'v0.2.0', 'v0.3.0-rc.1', 'v0.4.0-rc.1', 'v0.4.0-rc.2']).join() === 'v0.3.0,v0.4.0'],
    ['D-09: bekleyen adayin satirinda yalnizca "Kabul hedefi" varsa duser', candidateProblems(rows, ['v0.3.0']).length === 1],
    ['D-09: "Kabul oturumu: <tarih>" varsa gecer', candidateProblems(rows, ['v0.4.0']).length === 0],
    ['D-09: satiri olmayan aday duser', candidateProblems(rows, ['v0.9.0']).length === 1],
    ['bulgu yoksa issue acilmaz', planIssue([], [], '2026-11-28').action === 'none'],
    ['bulgu varsa ve issue yoksa acilir', created.action === 'create'],
    ['ayni bulgu kumesi ikinci kez yazilmaz', same.action === 'none' && same.number === 9],
    ['degisen bulgu mevcut issue\'yu gunceller', changed.action === 'edit' && changed.number === 9],
  ];
  const failed = checks.filter(([, pass]) => !pass);
  for (const [name] of failed) console.error(`  ✗ öz sınama: ${name}`);
  return failed.length === 0;
}

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

{
  if (!selfTest()) {
    console.error('✗ Plan hedef tarihi kuralı kendi sınamasını geçemedi');
    process.exit(1);
  }
  const SWEEP = process.argv.includes('--sweep');
  const DRY_RUN = process.argv.includes('--dry-run');
  const AT = arg('at');
  const TODAY = arg('today') ?? new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10); // TSI
  if (SWEEP && !DRY_RUN && (AT || arg('today'))) {
    console.error('--at ve --today taramada yalnızca --dry-run ile kullanılır.');
    process.exit(2);
  }
  const text = AT ? git('show', `${AT}:${PLAN}`) : readFileSync(PLAN, 'utf8');
  const rows = planRows(text);
  if (!rows || rows.length === 0) {
    console.error(`✗ ${PLAN} §5.2 tablosu bulunamadı; başlık ya da tablo değişmiş olabilir`);
    process.exit(1);
  }

  if (!SWEEP) {
    const tags = git('for-each-ref', '--format=%(refname:short)|%(creatordate:short)', 'refs/tags/v*')
      .split('\n').filter(Boolean).map((l) => l.split('|')).filter(([, d]) => d <= TODAY).map(([t]) => t);
    const pending = pendingCandidates(tags);
    const problems = [...formatProblems(rows), ...candidateProblems(rows, pending)];
    for (const p of problems) console.error(`✗ ${PLAN}: ${p} (MAN.2 YAKLAŞIM §2.4; #489)`);
    if (problems.length) process.exit(1);
    const targets = rows.flatMap((r) => r.targets).length;
    const late = overdueRows(rows, TODAY);
    for (const r of late) console.log(`  bilgi: ${r.name} — ${r.target.label} ${r.target.end} geçti; zamanlanmış tarama issue açar`);
    console.log(`✓ Plan hedefleri biçimde (§5.2: ${rows.length} satır, ${targets} kalın hedef; ${tags.length} etiket, ${pending.length} bekleyen aday${pending.length ? `: ${pending.join(', ')}` : ''})`);
    process.exit(0);
  }

  // Tarama: bicim sorunlari PR'da yakalanir; burada yalnizca gecikme.
  const findings = overdueRows(rows, TODAY);
  for (const f of findings) console.log(`Gecikmiş: ${f.name} — ${f.target.label} ${f.target.text} (bitiş ${f.target.end}, bugün ${TODAY})`);
  console.log(`§5.2: ${rows.length} satır, ${findings.length} gecikmiş hedef.`);
  if (DRY_RUN) process.exit(0);

  const REPO = process.env.GITHUB_REPOSITORY
    ?? execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], { encoding: 'utf8' }).trim();
  const openIssues = JSON.parse(execFileSync('gh', ['api', `repos/${REPO}/issues?state=open&labels=surec:MAN.2&per_page=100`], { encoding: 'utf8' }));
  const plan = planIssue(findings, openIssues, TODAY);
  if (plan.action === 'create') {
    const url = execFileSync('gh', ['issue', 'create', '--repo', REPO, '--title', SWEEP_TITLE, '--body', plan.body,
      '--label', 'tur:dokuman', '--label', 'surec:MAN.2', '--label', 'oncelik:yuksek',
      '--milestone', 'SK — Süreç ve Kalite (sürekli)'], { encoding: 'utf8' }).trim();
    console.log(`Kayıt açıldı: ${url}`);
  } else if (plan.action === 'edit') {
    execFileSync('gh', ['issue', 'edit', String(plan.number), '--repo', REPO, '--body', plan.body]);
    console.log(`Kayıt güncellendi: #${plan.number}`);
  } else if (plan.number) {
    console.log(`Kayıt değişmedi: #${plan.number}`);
  }
}
