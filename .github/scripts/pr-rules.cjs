// PR govdesi ve inceleme kurallari (#216, #390).
//
// Kurallar TEK yerde durur: "PR izlenebilirlik denetimi" ve "Dal Koruma Denetimi" is akislari
// bu modulu require ile yukler; pr-discipline-test.mjs ayni modulu sinar. Onceden kurallar is
// akisinin icindeydi ve test onlari metinden kesip calistiriyordu.
//
// #390 dersi: bir kural, uymayan ornekle sinanmadikca calistigi varsayilamaz. Boyut kurali
// "boyut gerekcesi" ifadesini govdenin HERHANGI bir yerinde ariyordu; sablonun kendi DoD satiri bu
// ifadeyi tasidigi icin kural hicbir zaman dusmedi (#364'te 1.713 satir vardi). Bu yuzden her
// kural, sablonun bos haliyle de sinanir.

'use strict';

// --- Atlanamaz tamamlanma maddeleri (#216) ---
const MANDATORY_DOD = [
  { name: 'Yetki sizintisi testi', pattern: /yetki\s+s[ıi]z[ıi]nt[ıi]s[ıi]/i },
  { name: 'Maskeleme testi', pattern: /maskeleme\s+testi/i },
];

function missingMandatoryDod(prBody) {
  const lines = (prBody || '').split('\n');
  return MANDATORY_DOD.filter(({ pattern }) => !lines.some((line) => {
    if (!pattern.test(line)) return false;
    if (/^\s*-\s*\[[xX]\]/.test(line)) return true;
    // "- [ ] ~~Madde~~ — gerekce": ustu cizili ve gerekcesi var.
    const struck = line.match(/^\s*-\s*\[ \]\s*~~[^~]+~~\s*[—–-]+\s*(.*)$/);
    return Boolean(struck && struck[1].trim().length >= 5);
  })).map((d) => d.name);
}

// --- PR boyutu (#216, #390) ---
// Uretilen dosyalar boyut sayimina girmez: degisikligi insan yazmadi.
const GENERATED = [
  /(^|\/)src\/shared\/api\/generated\//,
  /^docs\/api\/openapi-v1\.json$/,
  /\/Migrations\/[^/]+\.Designer\.cs$/,
  /ModelSnapshot\.cs$/,
  /(^|\/)package-lock\.json$/,
];
const SIZE_LIMIT = 1500;

function reviewableLines(files) {
  return (files || [])
    .filter((f) => !GENERATED.some((p) => p.test(f.filename)))
    .reduce((sum, f) => sum + (f.additions || 0) + (f.deletions || 0), 0);
}

// Gerekce, kendi satirinda "Boyut gerekcesi:" ile baslayan ve en az 20 karakter aciklama
// tasiyan bir paragraftir. Liste maddesi (sablonun DoD satiri dahil) gerekce sayilmaz.
function hasSizeJustification(prBody) {
  return lf(prBody).split('\n').some((line) => {
    if (/^\s*[-*]\s/.test(line)) return false;
    const m = line.match(/^\s*(?:\*\*)?boyut\s+gerek[çc]esi\s*:\s*(?:\*\*)?\s*(.*)$/i);
    return Boolean(m && m[1].replace(/[*_`]/g, '').trim().length >= 20);
  });
}

function needsSizeJustification(files, prBody) {
  return reviewableLines(files) > SIZE_LIMIT && !hasSizeJustification(prBody);
}

// --- Sablon yapisi (#390) ---
// T1'de 17 PR'da tamamlanma tanimi 8-16 maddeye inmisti (sablonda 26); 73 PR'in 45'inde
// "Neden?" veya "Notlar" yoktu. Govde sablonla karsilastirilir: basliklar ayni sirada,
// sablondaki her DoD maddesi govdede (isaretli, isaretsiz ya da gerekceyle ustu cizili).
const REQUIRED_SECTIONS = ['Ne değişti?', 'Neden?', 'Nasıl doğrulandı?'];

const normalize = (text) => text
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/[*~`]/g, '')
  .replace(/\s+/g, ' ')
  .trim()
  .toLocaleLowerCase('tr');

// GitHub'dan gelen govde CRLF tasiyabilir; satir kurallari LF ile calisir.
const lf = (text) => (text || '').replace(/\r\n/g, '\n');

const stripComments = (text) => lf(text).replace(/<!--[\s\S]*?-->/g, '');

function headingsOf(markdown) {
  return stripComments(markdown).split('\n')
    .filter((l) => /^## \S/.test(l))
    .map((l) => l.slice(3).trim());
}

// "- [ ] ..." maddeleri; girintili devam satirlari maddeye eklenir.
function checklistItems(markdown) {
  const items = [];
  let current = null;
  for (const line of stripComments(markdown).split('\n')) {
    const m = line.match(/^- \[([ xX])\] (.*)$/);
    if (m) {
      current = { checked: m[1] !== ' ', text: m[2] };
      items.push(current);
    } else if (current && /^\s{2,}\S/.test(line)) {
      current.text += ' ' + line.trim();
    } else {
      current = null;
    }
  }
  return items;
}

function sectionBody(markdown, heading) {
  const lines = stripComments(markdown).split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## \S/.test(l) || l.trim() === '---');
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
}

function templateProblems(prBody, rawTemplate) {
  const body = lf(prBody);
  const template = lf(rawTemplate);
  const problems = [];

  // 1. Basliklar: sablondakilerin hepsi, ayni sirada.
  const expected = headingsOf(template);
  const actual = headingsOf(body);
  const missing = expected.filter((h) => !actual.includes(h));
  if (missing.length > 0) {
    problems.push(`Sablon basliklari eksik: ${missing.map((h) => `"## ${h}"`).join(', ')}`);
  } else {
    const order = actual.filter((h) => expected.includes(h));
    if (order.join('|') !== expected.join('|')) {
      problems.push('Sablon basliklarinin sirasi degismis.');
    }
  }

  // 2. Zorunlu bolumler bos degil.
  for (const heading of REQUIRED_SECTIONS) {
    const text = sectionBody(body, heading);
    if (text !== null && text.replace(/[\s-]/g, '').length < 10) {
      problems.push(`"## ${heading}" bolumu bos.`);
    }
  }

  // 3. DoD: sablondaki her madde govdede, metni AYNEN (ardindan ":" veya " — " ile aciklama
  // gelebilir); maddeler silinmez ve kisaltilmaz (CONTRIBUTING §6). #351-#364'te metinler
  // kisaltilmisti ("guncellendi: PG-PERS-28").
  const templateItems = checklistItems(template).map((i) => normalize(i.text));
  const bodyItems = checklistItems(body);
  const bodyKeys = bodyItems.map((i) => normalize(i.text));
  const absent = templateItems.filter((key) => !bodyKeys.some((k) => k.startsWith(key)));
  if (absent.length > 0) {
    problems.push(
      `Tamamlanma tanimindan ${absent.length} madde silinmis (sablonda ${templateItems.length}): ` +
      absent.map((k) => `"${k.slice(0, 60)}…"`).join('; '));
  }

  // 4. Ustu cizili madde gerekcesiz olamaz.
  for (const item of bodyItems) {
    if (item.checked || !item.text.trim().startsWith('~~')) continue;
    const m = item.text.match(/^~~[\s\S]+~~\s*[—–-]+\s*(.*)$/);
    if (!m || m[1].trim().length < 5) {
      problems.push(`Ustu cizili madde gerekcesiz: "${normalize(item.text).slice(0, 50)}…"`);
    }
  }

  // 5. 33061 izlenebilirlik tablosu dolu.
  const traceRows = (sectionBody(body, '33061 izlenebilirliği') || '').split('\n')
    .filter((l) => /^\|/.test(l) && !/^\|\s*(Alan|---)/.test(l));
  for (const row of traceRows) {
    const cells = row.split('|').map((c) => c.trim());
    if (!cells[2]) problems.push(`33061 izlenebilirlik tablosunda bos alan: "${cells[1]}"`);
  }
  return problems;
}

// --- Buyuk PR'da inceleme notu (#390, KR-140) ---
// Boyut gerekcesi gereken PR'in onay yorumu neyin incelendigini "Incelenen:" satiriyla yazar.
function hasReviewNote(commentBody) {
  return /^\s*(?:\*\*)?[İI]ncelenen\s*:\s*(?:\*\*)?\s*\S.{9,}/mi.test(commentBody || '');
}

function needsReviewNote(files) {
  return reviewableLines(files) > SIZE_LIMIT;
}

// --- Ekran degisikliginde yerel deneme (#395) ---
// T1'deki 5 urun hatasinin 4'u CI'dan gecti ve yerel ortamda gercek veriyle denenince bulundu
// (#306, #315, #338, #357); ucu test verisinin, ikisi testin yalnizca varligi sinamasinin
// sonucuydu. On yuz kaynagini degistiren PR'da DoD'daki yerel deneme maddesi ISARETLI olmalidir;
// ustu cizilip gecilemez. Testler ve uretilen API tipleri kapsam disidir.
const SCREEN_SOURCE = /^src\/frontend\/dsg-hrms-web\/src\//;
const NOT_SCREEN = /(\/__tests__\/|\.test\.tsx?$|\/src\/test\/|\/shared\/api\/generated\/)/;
const LOCAL_TRIAL_ITEM = /yerel ortamda gerçek veriyle denendi/i;

function changesScreens(files) {
  return (files || []).some((f) => SCREEN_SOURCE.test(f.filename) && !NOT_SCREEN.test(f.filename));
}

function localTrialMissing(files, prBody) {
  if (!changesScreens(files)) return false;
  const item = lf(prBody || '').split('\n').find((l) => LOCAL_TRIAL_ITEM.test(l));
  return !(item && /^\s*-\s*\[[xX]\]/.test(item));
}

// --- Bagli issue'nun milestone'u (#438) ---
// CONTRIBUTING §5.2: "PR ve issue ayni asamaya baglanir". Denetim yalnizca PR'in milestone'una
// bakiyordu; elle acilan issue'lara milestone aliskanlikla verildi, is akislarinin otomatik actigi
// dort [HATA] kaydina (#286, #290, #305, #434) hic verilmedi ve A2'nin hata sayisinda gorunmediler.
// Kapatilan issue PR'la AYNI milestone'da olmalidir. "Refs" ile baglanan issue (genellikle
// gereksinim) baska bir asamada durabilir; onun yalnizca milestone'u olmasi aranir.
const LINK_PATTERN = /\b(clos(?:e[sd]?)|fix(?:e[sd]?)?|resolv(?:e[sd]?)|refs?)\s+#(\d+)/gi;

// HTML yorumu, kod blogu ve satir ici kod GitHub'da baglanti uretmez; burada da sayilmaz. Sablonun
// aciklama yorumu "Closes #42" ornegini tasir; #439'un govdesi ornegi `Closes #42` diye anar.
function linkedIssues(prBody) {
  const text = (prBody || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '');
  const byNumber = new Map();
  for (const m of text.matchAll(LINK_PATTERN)) {
    const number = Number(m[2]);
    const closing = !/^refs?$/i.test(m[1]);
    byNumber.set(number, { number, closing: closing || (byNumber.get(number)?.closing ?? false) });
  }
  return [...byNumber.values()];
}

// issues: [{ number, closing, milestone }]; milestone, issue'nun milestone basligi veya null.
// PR'in kendi milestone'u yoksa o eksik ayri maddede soylenir; burada yalnizca issue eksigi sayilir.
function issueMilestoneProblems(prMilestone, issues) {
  const problems = [];
  for (const issue of issues || []) {
    if (!issue.milestone) {
      problems.push(`#${issue.number} issue'sunda milestone yok. Issue, PR'la ayni WBS kaleminin milestone'una atanir` +
        (issue.closing && prMilestone ? ` ("${prMilestone}").` : '.'));
    } else if (issue.closing && prMilestone && issue.milestone !== prMilestone) {
      problems.push(`#${issue.number} issue'su "${issue.milestone}" milestone'unda, PR "${prMilestone}" milestone'unda. ` +
        'Kapatilan issue ile PR ayni asamaya baglanir.');
    }
  }
  return problems;
}

// --- Amaclanmayan kapatma ifadesi (#460) ---
// 18.11.2026'da gereksinim #42 yanlislikla kapandi: PR #439'un dal commit'lerinden birinin
// govdesinde, kod ornegi olarak kapatma sozcugu ve #42 yan yana geciyordu. Squash birlestirme dal
// commit'lerinin mesajlarini main commit'ine tasir; GitHub commit mesajini duz metin okur, ters
// tirnak onu korumaz. 20.11'de PR #461'in Notlar bolumunde ayni ifade yazildi; denetim yalnizca
// #42'nin milestone'u farkli oldugu icin dolayli olarak dustu.
// Kural: kapatma ifadesi yalnizca "Bagli issue" bolumunde yazilir. Commit mesajlarinda yalnizca o
// bolumde kapatilan issue'lar icin bulunabilir. Govdenin diger bolumlerinde kod icinde de sayilir:
// #403'te kod icindeki ifade #389'u kapatmadi, ama bu belgelenmis bir GitHub davranisi degil;
// yeniden yazmak ucuzdur. HTML yorumu sayilmaz (sablon ornegi her govdede, hicbir issue kapatmadi).
const CLOSING_REF = new RegExp(
  '\\b(?:clos(?:e[sd]?)|fix(?:e[sd]?)?|resolv(?:e[sd]?))(?:\\s+|\\s*:\\s*)' +
  '(?:[\\w.-]+\\/[\\w.-]+#(\\d+)|#(\\d+)|https:\\/\\/github\\.com\\/[\\w.-]+\\/[\\w.-]+\\/issues\\/(\\d+))',
  'gi');

function closingRefs(text) {
  return [...(text || '').matchAll(CLOSING_REF)]
    .map((m) => ({ number: Number(m[1] || m[2] || m[3]), phrase: m[0] }));
}

const LINK_SECTION = 'Bağlantılı issue';

// commits: [{ sha, message }]. isOpen(number): issue acik mi (verilmezse hepsi acik sayilir).
// Commit mesajinda zaten kapali issue'ya kapatma ifadesi zararsizdir ve duzeltmesi pahalidir
// (yeni dal); yiginli PR'da taban dalin commit'leri listede kalir (#312'de "#309"). Govde ise
// kolayca duzeltilir ve her zaman denetlenir.
function strayClosingRefs(prBody, commits, isOpen = () => true) {
  const text = stripComments(prBody);
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${LINK_SECTION}`);
  const section = sectionBody(prBody || '', LINK_SECTION) || '';
  const intended = new Set(closingRefs(section).map((r) => r.number));
  let outside = text;
  if (start >= 0) {
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((l) => /^## \S/.test(l) || l.trim() === '---');
    outside = [...lines.slice(0, start), ...(end < 0 ? [] : rest.slice(end))].join('\n');
  }
  const problems = [];
  for (const ref of closingRefs(outside)) {
    problems.push(`PR govdesinde "${LINK_SECTION}" bolumu disinda kapatma ifadesi var: "${ref.phrase}". ` +
      `Birlestirmede #${ref.number} kapanabilir. Kapatma ifadesi yalnizca o bolumde yazilir; ` +
      'baska yerde issue numarasi kapatma sozcugu olmadan anilir (orn. "#42 yeniden acildi").');
  }
  for (const commit of commits || []) {
    for (const ref of closingRefs(commit.message)) {
      if (intended.has(ref.number) || !isOpen(ref.number)) continue;
      problems.push(`${(commit.sha || '').slice(0, 7)} commit mesajinda "${ref.phrase}" var; #${ref.number} bu PR'in ` +
        `"${LINK_SECTION}" bolumunde kapatilan issue'lar arasinda degil. Squash birlestirme mesaji main'e tasir ` +
        've GitHub issue\'yu kapatir (ters tirnak korumaz, #460). Yeni bir commit eski mesaji silmez ve zorla ' +
        'gonderim (force-push) kullanilmaz: main\'den yeni dal acilir, eski dal "git merge --squash" ile tek ' +
        'commit\'e alinir, mesaj ifadesiz yazilir; yeni PR acilir, eskisi kapatilir.');
    }
  }
  return problems;
}

module.exports = {
  SIZE_LIMIT,
  closingRefs,
  strayClosingRefs,
  missingMandatoryDod,
  changesScreens,
  localTrialMissing,
  reviewableLines,
  hasSizeJustification,
  needsSizeJustification,
  templateProblems,
  hasReviewNote,
  needsReviewNote,
  linkedIssues,
  issueMilestoneProblems,
};
