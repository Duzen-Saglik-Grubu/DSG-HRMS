import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// PR disiplini kurallari (#216, #390) tek modulde: is akislari bu modulu require ile yukler,
// test de AYNI modulu sinar. Kopyalayip yeniden yazmak, sinanan kuralin calisandan sessizce
// ayrismasina yol acardi.
const require = createRequire(import.meta.url);
const {
  missingMandatoryDod, reviewableLines, needsSizeJustification, hasSizeJustification,
  templateProblems, hasReviewNote, needsReviewNote, localTrialMissing,
  linkedIssues, issueMilestoneProblems, closingRefs, strayClosingRefs,
  requirementClosingProblems, redMainProblems, failedChecks, forcedPushIssue, TRACEABILITY_CHECK,
  subjectProblems, classScanProblems, riskLinkProblems,
  changedAreas, reviewNoteText, reviewNoteWarnings,
} = require('./pr-rules.cjs');
const workflowText = readFileSync('.github/workflows/pr-traceability-check.yml', 'utf8');
const protectionText = readFileSync('.github/workflows/branch-protection-check.yml', 'utf8');
const template = readFileSync('.github/PULL_REQUEST_TEMPLATE.md', 'utf8').replace(/\r\n/g, '\n');

let failures = 0;
const check = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`  ${ok ? 'OK    ' : 'YANLIS'} ${name}${ok ? '' : `  (beklenen ${JSON.stringify(expected)}, gelen ${JSON.stringify(actual)})`}`);
};

console.log('Atlanamaz tamamlanma maddeleri:');
check('ikisi de isaretli',
  missingMandatoryDod('- [x] **Yetki sızıntısı testi** yazıldı\n- [x] **Maskeleme testi** yazıldı'), []);
check('ikisi de gerekceyle ustu cizili',
  missingMandatoryDod('- [ ] ~~Yetki sızıntısı testi~~ — kod değişikliği yok\n- [ ] ~~Maskeleme testi~~ — kod değişikliği yok'), []);
check('ASCII yazim',
  missingMandatoryDod('- [x] Yetki sizintisi testi\n- [X] Maskeleme testi'), []);
check('isaretsiz birakilmis',
  missingMandatoryDod('- [ ] **Yetki sızıntısı testi** yazıldı\n- [x] **Maskeleme testi** yazıldı'), ['Yetki sizintisi testi']);
check('ustu cizili ama gerekcesiz',
  missingMandatoryDod('- [x] Yetki sızıntısı testi\n- [ ] ~~Maskeleme testi~~'), ['Maskeleme testi']);
check('hic yazilmamis',
  missingMandatoryDod('## Tamamlanma Tanımı\n- [x] Testler'), ['Yetki sizintisi testi', 'Maskeleme testi']);
check('bos govde', missingMandatoryDod(null), ['Yetki sizintisi testi', 'Maskeleme testi']);

console.log('PR boyutu:');
const files = [
  { filename: 'src/backend/Dsg.Hrms.Api/Foo.cs', additions: 900, deletions: 100 },
  { filename: 'src/frontend/dsg-hrms-web/src/shared/api/generated/schema.ts', additions: 3000, deletions: 0 },
  { filename: 'docs/api/openapi-v1.json', additions: 800, deletions: 10 },
  { filename: 'src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/20261010203210_X.Designer.cs', additions: 2000, deletions: 0 },
  { filename: 'src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/HrmsDbContextModelSnapshot.cs', additions: 50, deletions: 2 },
  { filename: 'src/frontend/dsg-hrms-web/package-lock.json', additions: 400, deletions: 400 },
  { filename: 'src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/20261010203210_X.cs', additions: 40, deletions: 0 },
];
check('uretilen dosyalar sayilmaz', reviewableLines(files), 1040);
check('sinirin altinda gerekce gerekmez', needsSizeJustification(files, ''), false);
const big = [...files, { filename: 'src/frontend/dsg-hrms-web/src/Page.tsx', additions: 600, deletions: 0 }];
check('sinir asilinca gerekce gerekir', needsSizeJustification(big, 'govde'), true);
check('gerekce yazilmissa gecer', needsSizeJustification(big, '**Boyut gerekçesi:** iki ozellik ayrilamazdi, birbirine bagli'), false);
check('ASCII gerekce', needsSizeJustification(big, 'Boyut gerekcesi: iki ozellik birbirine bagli, ayrilamazdi'), false);
// #390: eski kural sablonun kendi DoD satiriyla her zaman geciyordu. Sablonun bos hali ve
// yalnizca DoD satiri isaretlenmis govde gerekce SAYILMAZ.
check('sablonun bos hali gerekce degildir', needsSizeJustification(big, template), true);
check('isaretli DoD satiri gerekce degildir',
  needsSizeJustification(big, "- [x] Üretilen dosyalar hariç 1.500 satırı aşıyorsa **Boyut gerekçesi:** yazıldı (CI denetler): Notlar'da"), true);
check('aciklamasiz gerekce yetmez', needsSizeJustification(big, '**Boyut gerekçesi:** yok'), true);
check('gerekce paragrafi Notlar icinde',
  hasSizeJustification('## Notlar\n\n**Boyut gerekçesi:** Değişiklik 1.569 satır, hepsi belge; rapor ve ekleri tek değerlendirme.'), true);

console.log('Sablon yapisi (#390):');
// Sablondan doldurulmus bir govde uretilir: yorumlar atilir, bolumler doldurulur, maddeler isaretlenir.
function filled(t) {
  return t.replace(/<!--[\s\S]*?-->/g, '')
    .replace('Closes #', 'Closes #1')
    .replace('## Ne değişti?\n', '## Ne değişti?\n\nBir değişiklik yapıldı ve anlatıldı.\n')
    .replace('## Neden?\n', '## Neden?\n\nÇünkü denetim bulgusu böyle istedi.\n')
    .replace('## Nasıl doğrulandı?\n', '## Nasıl doğrulandı?\n\nTestler çalıştırıldı ve geçti.\n')
    .replace(/^- \[ \] /gm, '- [x] ')
    .replace(/^\| (İlgili süreç\(ler\)|Gereksinim kimliği|Modül) \|\s*\|$/gm, '| $1 | değer |');
}
const ok = filled(template);
check('doldurulmus sablon gecer', templateProblems(ok, template), []);
const raw = templateProblems(template, template);
check('bos sablon: uc zorunlu bolum bos', raw.filter((p) => p.includes('bolumu bos')).length, 3);
check('bos sablon: izlenebilirlik tablosu bos', raw.filter((p) => p.includes('izlenebilirlik tablosunda')).length, 3);
const dodLines = ok.split('\n').filter((l) => /^- \[x\] /.test(l));
check('sablonda 27 DoD maddesi var', dodLines.length, 27);
const trimmed = ok.split('\n').filter((l) => !dodLines.slice(8, 18).includes(l)).join('\n');
check('10 madde silinmis govde duser',
  templateProblems(trimmed, template).some((p) => p.startsWith('Tamamlanma tanimindan 10 madde silinmis')), true);
check('Neden? basligi silinmis govde duser',
  templateProblems(ok.replace(/## Neden\?\n\nÇünkü[^\n]*\n/, ''), template), ['Sablon basliklari eksik: "## Neden?"']);
check('gerekceyle ustu cizili madde gecer',
  templateProblems(ok.replace('- [x] Listeleme uç noktaları sayfalanmış', '- [ ] ~~Listeleme uç noktaları sayfalanmış~~ — yeni uç yok'), template), []);
check('gerekcesiz ustu cizili madde duser',
  templateProblems(ok.replace('- [x] Listeleme uç noktaları sayfalanmış', '- [ ] ~~Listeleme uç noktaları sayfalanmış~~'), template).length, 1);
check('cok satirli madde ustu cizili ve gerekceli gecer',
  templateProblems(ok
    .replace('- [x] **İzlenebilirlik matrisi**', '- [ ] ~~**İzlenebilirlik matrisi**')
    .replace('(`docs/33061/izlenebilirlik-matrisi.md` §3)', '(`docs/33061/izlenebilirlik-matrisi.md` §3)~~ — kod yok'), template), []);

console.log('Buyuk PR inceleme notu (KR-140):');
check('not var', hasReviewNote('İnceledim ve onaylıyorum.\nİncelenen: arka uç satır satır, belgeler örneklemeyle'), true);
check('ASCII ve kalin yazim', hasReviewNote('**Incelenen:** testler ve is akisi satir satir'), true);
check('yalniz onay', hasReviewNote('PR #396 inceledim ve onaylıyorum.'), false);
check('bos not', hasReviewNote('İncelenen: hepsi'), false);
check('sinir asilinca not gerekir', needsReviewNote(big), true);
check('sinirin altinda not gerekmez', needsReviewNote(files), false);

console.log('Inceleme notu degisen alanlari adlandirir (#494, KR-159):');
const f = (...names) => names.map((filename) => ({ filename, additions: 1, deletions: 0 }));
check('alanlar dosyalardan cikar', changedAreas(f(
  'src/backend/Dsg.Hrms.Api/Program.cs',
  'src/backend/tests/Dsg.Hrms.Api.Tests/XTests.cs',
  'src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/20261212_X.cs',
  'src/frontend/dsg-hrms-web/src/features/x/X.tsx',
  'src/frontend/dsg-hrms-web/src/features/x/__tests__/X.test.tsx',
  'src/frontend/dsg-hrms-web/src/shared/api/generated/schema.ts',
  'docs/karar-kayit-defteri.md', 'CONTRIBUTING.md',
  '.github/workflows/ci.yml', 'docker/deploy-uat.sh')),
  ['generated', 'migration', 'tests', 'backend', 'frontend', 'docs', 'ci']);
check('CI kural testi testler alanidir', changedAreas(f('.github/scripts/pr-discipline-test.mjs', '.github/scripts/pr-rules.cjs')), ['tests', 'ci']);
check('not metni: satir ve izleyen liste',
  reviewNoteText('İnceledim ve onaylıyorum.\n\nİncelenen:\n- belgeler satır satır\n- iş akışı\n\nimza'), '- belgeler satır satır\n- iş akışı');
const fixedText = 'PR #499 inceledim ve onaylıyorum.\nİncelenen: arka uç ve testler satır satır; belgeler ve üretilen tipler örneklemeyle';
check('NEGATIF (gercek: #499): yalniz belge degisen PR\'da hazir metin uyarir',
  reviewNoteWarnings(f('docs/33061/x.md'), fixedText),
  ['Notta değişmeyen alan anılıyor: üretilen tipler, testler, arka uç.']);
check('NEGATIF (gercek: #512): CI degisikligi notta anilmiyor',
  reviewNoteWarnings(f('docs/x.md', '.github/workflows/main-health-sweep.yml'), fixedText).length, 2);
check('alanlari adlandiran not uyarmaz',
  reviewNoteWarnings(f('docs/x.md', '.github/workflows/ci.yml', '.github/scripts/script-mode-check-test.mjs'),
    'İncelenen: iş akışı ve testler satır satır; belgeler örneklemeyle'), []);
check('ASCII yazim da tanınir',
  reviewNoteWarnings(f('src/frontend/dsg-hrms-web/src/a.tsx', 'src/backend/Dsg.Hrms.Api/a.cs'),
    '**Incelenen:** on yuz ve arka uc satir satir'), []);
check('not yoksa tek uyari', reviewNoteWarnings(f('docs/x.md'), 'İnceledim ve onaylıyorum.').length, 1);
check('Dal Koruma Denetimi uyarilari kullanir', protectionText.includes('rules.reviewNoteWarnings('), true);
check('PR denetimi alanlari gosterir', workflowText.includes('rules.changedAreas(files)'), true);

// Gereksinim belgesinde degisiklik gecmisi satiri (#235): is akisindan AYNEN okunur.
const hStart = workflowText.indexOf('// BASLA: gecmis-satiri');
const hEnd = workflowText.indexOf('// BITIR: gecmis-satiri');
if (hStart < 0 || hEnd < 0) {
  console.error('gecmis-satiri blogu is akisi dosyasinda bulunamadi.');
  process.exit(1);
}
const missingHistoryRows = new Function(`${workflowText.slice(hStart, hEnd)}\nreturn missingHistoryRows;`)();
const SYG = 'docs/33061/TEC.3-sistem-yazilim-gereksinimleri/gereksinimler/SYG-KMLK.md';
const PG = 'docs/33061/TEC.2-paydas-ihtiyac-ve-gereksinimleri/paydas-gereksinimleri/PG-KMLK.md';
const MATRIS = 'docs/33061/izlenebilirlik-matrisi.md';
const row = '+| 2026-10-15 | 1.9 | Degisiklik (#1) | Bilgi Islem |';

console.log('Gereksinim belgesinde gecmis satiri:');
check('SYG degisti, gecmis satiri eklendi',
  missingHistoryRows([{ filename: SYG, status: 'modified', patch: `@@ -1 +1 @@\n-eski\n+yeni\n${row}` }]), []);
check('SYG degisti, gecmis satiri yok',
  missingHistoryRows([{ filename: SYG, status: 'modified', patch: '@@ -1 +1 @@\n-eski\n+yeni' }]), [SYG]);
check('PG ve matris degisti, yalniz matriste satir var',
  missingHistoryRows([
    { filename: PG, status: 'modified', patch: '+| **REQ-KMLK-001** | metin |' },
    { filename: MATRIS, status: 'modified', patch: row },
  ]), [PG]);
check('silinen gecmis satiri sayilmaz',
  missingHistoryRows([{ filename: SYG, status: 'modified', patch: '-| 2026-10-14 | 1.8 | Eski | Bilgi Islem |' }]), [SYG]);
check('sablon ve yeni dosya denetlenmez',
  missingHistoryRows([
    { filename: 'docs/33061/TEC.2-paydas-ihtiyac-ve-gereksinimleri/paydas-gereksinimleri/SABLON-PG.md', status: 'modified', patch: '+x' },
    { filename: 'docs/33061/TEC.3-sistem-yazilim-gereksinimleri/gereksinimler/SYG-PRSN.md', status: 'added', patch: '+x' },
  ]), []);
check('baska belge denetlenmez',
  missingHistoryRows([{ filename: 'docs/adr/ADR-0006-kimlik-dogrulama-ve-oturum.md', status: 'modified', patch: '+x' }]), []);
check('patch yoksa (cok buyuk) gecer',
  missingHistoryRows([{ filename: SYG, status: 'modified' }]), []);

// Is akislarindaki betikler derlenebilir mi? Yazim hatasi aksi halde CI'da ilk calismada,
// main'deki denetimde ise ancak birlestirmeden sonra gorulurdu (#390).
console.log('Is akisi betikleri:');
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
for (const wf of ['.github/workflows/pr-traceability-check.yml', '.github/workflows/branch-protection-check.yml', '.github/workflows/issue-label-check.yml']) {
  const lines = readFileSync(wf, 'utf8').replace(/\r\n/g, '\n').split('\n');
  lines.forEach((line, i) => {
    if (!/^\s+script: \|\s*$/.test(line)) return;
    const indent = line.search(/\S/);
    const body = [];
    for (const l of lines.slice(i + 1)) {
      if (l.trim() !== '' && l.search(/\S/) <= indent) break;
      body.push(l);
    }
    let compiled = true;
    try {
      new AsyncFunction('github', 'context', 'core', 'require', body.join('\n'));
    } catch {
      compiled = false;
    }
    check(`${wf.split('/').pop()}:${i + 1} derleniyor`, compiled, true);
  });
}


console.log('\nEkran degisikliginde yerel deneme (#395):');
const screen = [{ filename: 'src/frontend/dsg-hrms-web/src/features/personnel/pages/PersonListPage.tsx' }];
const testOnly = [{ filename: 'src/frontend/dsg-hrms-web/src/features/personnel/pages/__tests__/PersonListPage.test.tsx' }];
const generated = [{ filename: 'src/frontend/dsg-hrms-web/src/shared/api/generated/schema.ts' }];
const backend = [{ filename: 'src/backend/Dsg.Hrms.Api/Program.cs' }];
const ticked = '- [x] Ekran değişikliği varsa onaydan önce **yerel ortamda gerçek veriyle denendi**; neyin denendiği "Nasıl doğrulandı?" altında yazılı (CI denetler)';
const struck = '- [ ] ~~Ekran değişikliği varsa onaydan önce **yerel ortamda gerçek veriyle denendi**; neyin denendiği "Nasıl doğrulandı?" altında yazılı (CI denetler)~~ — vakit yok';
check('ekran degisti, madde isaretli: gecer', localTrialMissing(screen, ticked), false);
check('NEGATIF: ekran degisti, madde ustu cizili: duser', localTrialMissing(screen, struck), true);
check('NEGATIF: ekran degisti, madde yok: duser', localTrialMissing(screen, 'govde'), true);
check('NEGATIF: bos sablonla ekran degisti: duser', localTrialMissing(screen, template), true);
check('yalniz test degisti: kural disi', localTrialMissing(testOnly, struck), false);
check('yalniz uretilen tipler degisti: kural disi', localTrialMissing(generated, struck), false);
check('backend degisti: kural disi', localTrialMissing(backend, struck), false);

console.log('\nBagli issue milestone\'u (#438):');
const A2 = 'A2 — Temel Modüller';
const SK = 'SK — Süreç ve Kalite (sürekli)';
check('Closes ve Refs ayrilir', linkedIssues('Closes #12\nRefs #7'),
  [{ number: 12, closing: true }, { number: 7, closing: false }]);
check('Fixes, resolves ve kucuk harf: kapatan', linkedIssues('fixes #3, resolves #4').map((i) => i.closing), [true, true]);
check('Ayni issue Refs ve Closes ile: kapatan sayilir', linkedIssues('Refs #5\nCloses #5'), [{ number: 5, closing: true }]);
check('Bos sablonda bagli issue yok', linkedIssues(template), []);
check('Satir ici koddaki ornek sayilmaz (#439 govdesi)', linkedIssues('Closes #438\n\nSablondaki `Closes #42` ornegi sayilmaz.'),
  [{ number: 438, closing: true }]);
check('Kod blogundaki ornek sayilmaz', linkedIssues('Refs #7\n```\nCloses #42\n```'), [{ number: 7, closing: false }]);
check('Kapatilan issue PR ile ayni milestone\'da: gecer',
  issueMilestoneProblems(A2, [{ number: 1, closing: true, milestone: A2 }]), []);
check('Refs issue baska asamada: gecer', issueMilestoneProblems(SK, [{ number: 2, closing: false, milestone: A2 }]), []);
check('NEGATIF: otomatik kayit milestone\'suz kapatiliyor (#434, PR #436): duser',
  issueMilestoneProblems(A2, [{ number: 434, closing: true, milestone: null }]).length, 1);
check('NEGATIF: Refs issue milestone\'suz: duser',
  issueMilestoneProblems(A2, [{ number: 2, closing: false, milestone: null }]).length, 1);
check('NEGATIF: kapatilan issue baska milestone\'da: duser',
  issueMilestoneProblems(A2, [{ number: 3, closing: true, milestone: 'A3 — Yatay Altyapı' }]).length, 1);
check('PR milestone\'suz: issue tarafinda sorun sayilmaz (PR eksigi ayri madde)',
  issueMilestoneProblems(null, [{ number: 4, closing: true, milestone: A2 }]), []);
check('Ileti issue numarasini ve beklenen milestone\'u soyler',
  /#434.*"A2 — Temel Modüller"/.test(issueMilestoneProblems(A2, [{ number: 434, closing: true, milestone: null }])[0]), true);
check('Is akisi kurali bu modulden calistiriyor',
  workflowText.includes('prRules.linkedIssues(body)') && workflowText.includes('prRules.issueMilestoneProblems('), true);

console.log('Amaclanmayan kapatma ifadesi (#460):');
// #439'un dal commit'i 4d29917, aynen. Squash birlestirmede main'e tasindi ve #42'yi kapatti.
const MSG_439 = "fix(izlenebilirlik): koddaki issue ornegi baglanti sayilmaz (#438)\n\n" +
  "Ilk CI calismasi PR'in kendi govdesini dusurdu: govdedeki `Closes #42`\n" +
  'ornegi kapatilan issue sanildi. GitHub kod ve HTML yorumundaki ifadeyi\n' +
  'baglanti saymaz; kural da artik saymaz. Iki yeni ornek.\n\n' +
  'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>';
const body438 = filled(template).replace(/^Closes #\d*$/m, 'Closes #438');
const stray = strayClosingRefs(body438, [{ sha: '4d29917abc', message: MSG_439 }]);
check('NEGATIF: #439 commit mesaji, ters tirnak icinde #42: duser', stray.length, 1);
check('Ileti commit\'i ve issue numarasini soyler', /4d29917.*#42/.test(stray[0] || ''), true);
check('Kendi issue\'sunu kapatan commit mesaji gecer',
  strayClosingRefs(body438, [{ sha: 'a', message: 'ci: x\n\nCloses #438' }]), []);
check('Zaten kapali issue\'ya commit ifadesi gecer (yiginli PR, #312)',
  strayClosingRefs(body438, [{ sha: 'a', message: MSG_439 }], (n) => n !== 42), []);
check('NEGATIF: govde Notlar\'inda duz metin (PR #461): duser',
  strayClosingRefs(body438.replace('## Notlar', '## Notlar\n\nYanlislikla kapandi; ifade Closes #42 idi.'), []).length, 1);
check('NEGATIF: govdede kod icinde de duser (#403 bicimi)',
  strayClosingRefs(body438 + '\n\nIkinci PR\'da `Closes #389` ile gelecek.', []).length, 1);
check('Govdede HTML yorumundaki sablon ornegi sayilmaz', strayClosingRefs(template.replace(/^Closes #$/m, 'Closes #1'), []), []);
check('Govdede kapatma sozcugu olmadan anma gecer',
  strayClosingRefs(body438 + '\n\n#42 yeniden acildi; fix(ci) basligi ve "fixture #3" sayilmaz.', []), []);
check('Iki nokta, depo onekli ve adresli bicimler de bulunur',
  closingRefs('Fixes: #5, resolves o/r#6, closes https://github.com/o/r/issues/7').map((r) => r.number), [5, 6, 7]);
check('Is akisi kurali bu modulden calistiriyor (#460)',
  workflowText.includes('prRules.strayClosingRefs(') && workflowText.includes('pulls.listCommits'), true);

console.log('Birlestirme kurallari (#463):');
check('NEGATIF: gereksinim issue\'su kapatiliyor (#42 turu): duser',
  requirementClosingProblems([{ number: 42, closing: true, labels: ['tur:gereksinim', 'modul:altyapi'] }]).length, 1);
check('Gereksinim issue\'su Refs ile: gecer',
  requirementClosingProblems([{ number: 42, closing: false, labels: ['tur:gereksinim'] }]), []);
check('Gorev issue\'su kapatiliyor: gecer',
  requirementClosingProblems([{ number: 463, closing: true, labels: ['tur:gelistirme'] }]), []);

console.log('Hata kaydinda sinif taramasi (#491):');
const scan = (sinif, tarama, onlem) => `### Aynı sınıf başka nerede?\n\nSınıf: ${sinif}\nTarama: ${tarama}\nKalıcı önlem: ${onlem}\n`;
const FULL = scan('ekran yerel onbellek yenilemesi', '`rg "invalidateQueries" src` — 3 ekran, hepsi onekli', 'ortak yenileme yolu, mimari test');
const bugIssue = (body, comments = [], extra = {}) => ({ number: 419, closing: true, title: '[HATA] liste yenilenmiyor', labels: ['tur:hata', 'surec:TEC.13'], body, comments, ...extra });
check('Govdede tam bolum: gecer', classScanProblems([bugIssue(`### Ne oldu?\n\nx\n\n${FULL}\n### traceId\n\n_No response_`)]), []);
check('NEGATIF: bolum yok (#357 turu): duser', classScanProblems([bugIssue('### Ne oldu?\n\nx')]).length, 1);
check('NEGATIF: acilistaki "incelenecek" kapanista kalmis: duser',
  /Sınıf, Tarama, Kalıcı önlem/.test(classScanProblems([bugIssue(scan('incelenecek', 'incelenecek', 'incelenecek'))])[0] || ''), true);
check('NEGATIF: kalici onlem bos: yalniz o eksik',
  /eksik: Kalıcı önlem\./.test(classScanProblems([bugIssue(scan('x', 'y', ''))])[0] || ''), true);
check('NEGATIF: "incelenecek — oneri: ..." karar degildir (#506 acilisi): duser',
  /eksik: Kalıcı önlem\./.test(classScanProblems([bugIssue(scan('x', 'y', 'incelenecek — öneri: ortak yardımcı'))])[0] || ''), true);
check('NEGATIF: kalici onlem yalnizca "yok" (gerekcesiz): duser',
  /eksik: Kalıcı önlem\./.test(classScanProblems([bugIssue(scan('x', 'y', 'Yok.'))])[0] || ''), true);
check('NEGATIF: sablon bos birakilmis (_No response_): duser',
  classScanProblems([bugIssue('### Aynı sınıf başka nerede?\n\n_No response_\n')]).length, 1);
check('Otomatik main kirmizi kaydi: bolum yorumda: gecer',
  classScanProblems([bugIssue('## Belirti\n\nx', ['Neden bulundu.', FULL], { labels: ['tur:hata'], title: '[HATA] main kırmızı: CI' })]), []);
check('Son yazilan gecerli: govde dolu, sonraki yorum "incelenecek": duser',
  classScanProblems([bugIssue(FULL, [scan('incelenecek', 'x', 'y')])]).length, 1);
check('Kalin anahtar ve madde imi kabul edilir',
  classScanProblems([bugIssue('### Aynı sınıf başka nerede?\n- **Sınıf:** a\n- **Tarama:** b\n- **Kalıcı önlem:** yok; gerekce: tek ekran\n')]), []);
check('Refs ile baglanan hata kaydi denetlenmez', classScanProblems([bugIssue('x', [], { closing: false })]), []);
check('Hata olmayan kapatilan issue denetlenmez',
  classScanProblems([{ number: 491, closing: true, title: '[DÜZELTİCİ] x', labels: ['tur:duzeltici-faaliyet'], body: 'x' }]), []);
const bugTemplate = readFileSync('.github/ISSUE_TEMPLATE/03-bug.yml', 'utf8');
check('Hata sablonu ayni basligi ve uc anahtari tasiyor; acilis degeri kapanista duser',
  bugTemplate.includes('label: "Aynı sınıf başka nerede?"')
  && classScanProblems([bugIssue(`### Aynı sınıf başka nerede?\n\n${(bugTemplate.match(/id: class_scan[\s\S]*?value: \|\n((?: {8}.*\n)+)/) || ['', ''])[1].replace(/^ {8}/gm, '')}`)]).length === 1
  && ['Sınıf: incelenecek', 'Tarama: incelenecek', 'Kalıcı önlem: incelenecek'].every((k) => bugTemplate.includes(k)), true);
check('Is akisi kurali bu modulden calistiriyor ve yorumlari okuyor (#491)',
  workflowText.includes('prRules.classScanProblems(') && workflowText.includes('issues.listComments'), true);

console.log('Hata ve duzeltici kayitta risk defteri baglantisi (#489):');
const REGISTER = '## 2. Risk Kayıtları\n\n### R-24 — UAT kapasitesi\n\n| **Durum** | disk dolu (#450) |\n\n### R-28 — Sessiz kalan otomatik kontrol\n\n| **Durum** | x |\n\n---\n\n## 3. Özet\n\n#478\n';
const risk = (value) => `### Ne oldu?\n\nx\n\n### Risk defteri\n\n${value}\n\n### traceId\n\n_No response_`;
const riskBug = (body, comments = [], extra = {}) => ({ number: 450, closing: true, title: '[HATA] UAT diski doldu', labels: ['tur:hata'], body, comments, ...extra });
check('R-NN defterde ve kayit issue\'yu aniyor: gecer', riskLinkProblems([riskBug(risk('R-24'))], REGISTER), []);
check('NEGATIF: bolum yok (A-03 turu): duser', riskLinkProblems([riskBug('### Ne oldu?\n\nx')], REGISTER).length, 1);
check('NEGATIF: sablon bos (_No response_): duser', riskLinkProblems([riskBug(risk('_No response_'))], REGISTER).length, 1);
check('NEGATIF: kapanista hala "yeni": duser',
  /yalnızca açılışta/.test(riskLinkProblems([riskBug(risk('yeni'))], REGISTER)[0] || ''), true);
check('NEGATIF: R-NN defterde yok: duser',
  /R-99 risk defterinde yok/.test(riskLinkProblems([riskBug(risk('R-99'))], REGISTER)[0] || ''), true);
check('NEGATIF: R-28 var ama kaydi issue\'yu anmiyor (#478 ozette, kayitta degil): duser',
  /R-28 kaydı #478'i anmıyor/.test(riskLinkProblems([riskBug(risk('R-28'), [], { number: 478 })], REGISTER)[0] || ''), true);
check('NEGATIF: iki risk, biri issue\'yu anmiyor: yalniz o duser',
  riskLinkProblems([riskBug(risk('R-24, R-28 — disk ve tarama'))], REGISTER).length, 1);
check('NEGATIF: #4500 #450 sayilmaz', riskLinkProblems([riskBug(risk('R-24'), [], { number: 45 })], REGISTER).length, 1);
check('"risk değil — gerekce": gecer', riskLinkProblems([riskBug(risk('risk değil — tek ekranda görsel kayma'))], REGISTER), []);
check('NEGATIF: "risk değil" gerekcesiz: duser', riskLinkProblems([riskBug(risk('Risk değil.'))], REGISTER).length, 1);
check('Son yazilan gecerli: govde "yeni", yorum R-24: gecer',
  riskLinkProblems([riskBug(risk('yeni'), ['Deftere işlendi.\n\n### Risk defteri\nR-24 — disk'])], REGISTER), []);
check('Duzeltici faaliyet kaydi da denetlenir',
  riskLinkProblems([{ number: 489, closing: true, title: '[DÜZELTİCİ] x', labels: ['tur:duzeltici-faaliyet'], body: 'x' }], REGISTER).length, 1);
check('Refs ile baglanan kayit ve gorev issue\'su denetlenmez',
  riskLinkProblems([riskBug('x', [], { closing: false }), { number: 7, closing: true, title: '[GÖREV] x', labels: ['tur:gelistirme'], body: 'x' }], REGISTER), []);
for (const [file, sample] of [['03-bug.yml', 'R-24'], ['05-corrective-action.yml', 'R-24']]) {
  const form = readFileSync(`.github/ISSUE_TEMPLATE/${file}`, 'utf8');
  check(`${file}: "Risk defteri" alani zorunlu ve kuralin basligiyla bulunur`,
    /id: risk\n\s+attributes:\n\s+label: "Risk defteri"[\s\S]*?required: true/.test(form)
    && riskLinkProblems([riskBug(`### Risk defteri\n\n${sample}`)], REGISTER).length === 0, true);
}
check('Is akisi kurali bu modulden calistiriyor, defteri PR\'dan okuyor ve duzeltici kaydin yorumlarini aliyor (#489)',
  workflowText.includes('prRules.riskLinkProblems(linked, riskRegister)')
  && workflowText.includes('risk-kayit-defteri.md') && workflowText.includes("|| labels.includes('tur:duzeltici-faaliyet')"), true);
const RED ={ number: 500, title: '[HATA] main kırmızı: CI' };
const UNVERIFIED = { number: 501, title: '[HATA] main doğrulanmadı: CI' };
const BUG = { number: 502, title: '[HATA] Liste suzgeci bos donuyor' };
check('NEGATIF: main kirmiziyken ozellik PR\'i: duser', redMainProblems('feat(personel): kart', [RED], []).length, 1);
check('NEGATIF: main dogrulanmadiyken ozellik PR\'i: duser', redMainProblems('feat: x', [UNVERIFIED], []).length, 1);
check('NEGATIF: kirici ozellik (feat!:) da duser', redMainProblems('feat!: x', [RED], []).length, 1);
check('Ileti kirmizi kaydi soyler', /#500/.test(redMainProblems('feat: x', [RED], [])[0] || ''), true);
check('Duzeltme PR\'i main kirmiziyken gecer', redMainProblems('fix(ci): x', [RED], []), []);
check('Kirmizi kaydi kapatan ozellik PR\'i gecer', redMainProblems('feat: x', [RED], [500]), []);
check('Siradan hata kaydi main\'i kirmizi yapmaz', redMainProblems('feat: x', [BUG], []), []);
check('Acik kayit yoksa gecer', redMainProblems('feat: x', [], []), []);
// PR #466'nin son commit'indeki gercek bicim: PR denetimi her etiket, milestone ve govde
// degisikliginde yeniden calisti (8 calisma); digerleri birer kez.
const T = TRACEABILITY_CHECK;
const runs466 = [
  ...[136789992927, 136789993351, 136789994675, 136789994922, 136789995092, 136789996480, 136789996491, 136793982560, 136801287744]
    .map((id) => ({ id, name: T, status: 'completed', conclusion: 'success' })),
  { id: 136789993243, name: 'Derleme, test ve kapsam', status: 'completed', conclusion: 'success' },
  { id: 136789993252, name: 'Konteyner taramasi (trivy) (api)', status: 'completed', conclusion: 'skipped' },
];
check('PR #466 bicimi: hepsi gecti', failedChecks(runs466), []);
check('Eski calisma dustu, yenisi gecti: gecer',
  failedChecks([{ id: 1, name: T, status: 'completed', conclusion: 'failure' }, { id: 2, name: T, status: 'completed', conclusion: 'success' }]), []);
check('NEGATIF: eski calisma gecti, son calisma dustu: duser (#461 govdesi bicimi)',
  failedChecks([{ id: 1, name: T, status: 'completed', conclusion: 'success' }, { id: 2, name: T, status: 'completed', conclusion: 'failure' }]).length, 1);
check('NEGATIF: bitmemis denetimle birlestirme: duser',
  failedChecks([...runs466, { id: 9, name: 'Uctan uca testler', status: 'in_progress', conclusion: null }]).length, 1);
check('NEGATIF: iptal edilen denetim: duser',
  failedChecks([...runs466, { id: 9, name: 'Uctan uca testler', status: 'completed', conclusion: 'cancelled' }]).length, 1);
check('NEGATIF: PR denetimi hic calismamis: duser',
  failedChecks([{ id: 1, name: 'Derleme, test ve kapsam', status: 'completed', conclusion: 'success' }]).length, 1);
check('Olagan gonderim kayit acmaz', forcedPushIssue({ forced: false, before: 'a', after: 'b' }), null);
const forced = forcedPushIssue({ forced: true, before: '1234567890', after: 'abcdef0123', pusher: { name: 'x' } });
check('NEGATIF: zorla gonderim kayit acar, uclari soyler', /1234567.*abcdef0/.test(forced?.title || ''), true);
check('Is akislari kurallari bu modulden calistiriyor (#463)',
  workflowText.includes('prRules.requirementClosingProblems(') && workflowText.includes('prRules.redMainProblems(')
  && protectionText.includes('rules.failedChecks(') && protectionText.includes('rules.forcedPushIssue(')
  && protectionText.includes('rules.redMainProblems(') && protectionText.includes('checks: read'), true);

console.log('\nCommit ozeti (K-23; #465):');
check('kucuk harfle, noktasiz: gecer', subjectProblems('fix(personel): liste adresinde gorunum secimi kaybolmasin (#469)'), []);
check('kisaltma serbest: TLS', subjectProblems('feat(uat): TLS (HTTPS) devreye alindi'), []);
check('tanimlayici serbest: HRMS_DEPLOYER, ADR-0011, A6, KR-119',
  ['ci(x): HRMS_DEPLOYER zorunlu', 'docs(adr): ADR-0011 kapilari', 'ci(uat): A6 bekler', 'docs(x): KR-119 notu'].flatMap(subjectProblems), []);
check("buyuk harfli kisaltma ve ek: İK'ya", subjectProblems("feat(personel): İK'ya bildir ekranlari (#329)"), []);
check('ozel ad listesi: Bilgi Islem, Profilim', ['docs(x): Bilgi Islem provasi', 'fix(personel): Profilim yenilenir'].flatMap(subjectProblems), []);
check('kapsamsiz ve kirici: gecer', subjectProblems('feat!: yeni bicim'), []);
check('NEGATIF: buyuk harfle baslayan sozcuk (gercek: #456)',
  subjectProblems("feat(dagitim): Dagitan HRMS_DEPLOYER'dan, iki kayit ayni deger (#451) (#456)").length, 1);
check('NEGATIF: Turkce buyuk harf', subjectProblems('fix(x): Özet buyuk harfle').length, 1);
check('NEGATIF: sonda nokta', subjectProblems('fix(x): yeni alan.').length, 1);
check('NEGATIF: issue numarasindan once nokta', subjectProblems('fix(x): yeni alan. (#12)').length, 1);
check('NEGATIF: ikisi birden', subjectProblems('fix(x): Ekle alan.').length, 2);
check('PR basligi ve commit kancasi ayni islevi calistiriyor',
  workflowText.includes('subjectProblems(title)') && readFileSync('.githooks/commit-msg', 'utf8').includes('subjectProblems('), true);

console.log(failures === 0 ? '\nTum ornekler beklendigi gibi.' : `\n${failures} ornek beklenenden farkli!`);
process.exit(failures ? 1 : 0);
