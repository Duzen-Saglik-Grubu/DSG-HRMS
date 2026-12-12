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

// --- Inceleme notu degisen alanlari adlandirir (#494, KR-159) ---
// T1'de #401'den sonraki 46 onayin hepsinde ayni hazir metin vardi ("arka uc ve testler satir
// satir; belgeler ve uretilen tipler orneklemeyle"); 35'inde arka uc degisikligi yoktu. Kural
// yalnizca satirin varligini sinadigi icin not neyin incelendigini gostermiyordu. Not artik
// degisen alanlari adlandirir: degismeyen bir alanin anilmasi ya da degisen bir alanin hic
// anilmamasi UYARIDIR (issue acmaz; issue yalnizca buyuk PR'da not hic yoksa acilir, KR-140).
// Sira onemlidir: dosya ilk eslesen alana yazilir.
const REVIEW_AREAS = [
  { key: 'generated', name: 'üretilen tipler',
    file: /(^|\/)src\/shared\/api\/generated\/|^docs\/api\/openapi-v1\.json$/,
    note: /[üu]retilen\s+tip|openapi/i },
  { key: 'migration', name: 'migration',
    file: /^src\/backend\/.*\/Migrations\//,
    note: /migration/i },
  { key: 'tests', name: 'testler',
    file: /^src\/backend\/tests\/|\/__tests__\/|\.test\.tsx?$|\/src\/test\/|^src\/frontend\/[^/]+\/e2e\/|-test\.(mjs|sh)$/,
    note: /\btest/i },
  { key: 'backend', name: 'arka uç',
    file: /^src\/backend\//,
    note: /arka\s*u[çc]|backend/i },
  { key: 'frontend', name: 'ön yüz',
    file: /^src\/frontend\//,
    note: /[öo]n\s*y[üu]z|frontend|ekran/i },
  { key: 'docs', name: 'belgeler',
    file: /\.md$|^docs\//,
    note: /belge|dok[üu]man/i },
  { key: 'ci', name: 'CI ve betikler',
    file: /^\.github\/|^\.githooks\/|^docker\/|^tools\/|\.(sh|mjs|cjs|ya?ml)$/,
    note: /\bCI\b|betik|i[şs]\s*ak[ıi][şs]|workflow|docker/i },
];

function reviewAreaOf(filename) {
  const area = REVIEW_AREAS.find((a) => a.file.test(filename));
  return area ? area.key : null;
}

// Degisen alanlar, REVIEW_AREAS sirasinda ve tekrarsiz.
function changedAreas(files) {
  const keys = new Set((files || []).map((f) => reviewAreaOf(f.filename)).filter(Boolean));
  return REVIEW_AREAS.filter((a) => keys.has(a.key)).map((a) => a.key);
}

function areaNames(keys) {
  return keys.map((k) => REVIEW_AREAS.find((a) => a.key === k).name);
}

// Notun metni: "Incelenen:" satiri ve onu izleyen bos olmayan satirlar (liste maddeleri dahil).
function reviewNoteText(commentBody) {
  const lines = lf(commentBody || '').split('\n');
  const start = lines.findIndex((l) => /^\s*(?:\*\*)?[İI]ncelenen\s*:/i.test(l));
  if (start < 0) return null;
  const out = [];
  for (let i = start; i < lines.length && lines[i].trim() !== ''; i++) out.push(lines[i]);
  return out.join('\n').replace(/^\s*(?:\*\*)?[İI]ncelenen\s*:\s*(?:\*\*)?/i, '');
}

function mentionedAreas(noteText) {
  return REVIEW_AREAS.filter((a) => a.note.test(noteText || '')).map((a) => a.key);
}

// Uyari listesi: bos dizi = not degisiklikle uyumlu.
function reviewNoteWarnings(files, commentBody) {
  const text = reviewNoteText(commentBody);
  const changed = changedAreas(files);
  if (text === null) {
    return [`İnceleme notu yok; değişen alanlar: ${areaNames(changed).join(', ') || '—'}.`];
  }
  const mentioned = mentionedAreas(text);
  const warnings = [];
  const extra = mentioned.filter((k) => !changed.includes(k));
  const unnamed = changed.filter((k) => !mentioned.includes(k));
  if (extra.length) warnings.push(`Notta değişmeyen alan anılıyor: ${areaNames(extra).join(', ')}.`);
  if (unnamed.length) warnings.push(`Değişen alan notta anılmıyor: ${areaNames(unnamed).join(', ')}.`);
  return warnings;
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

// --- Birlestirme kurallari (#463) ---
// Kural denetim envanterinde (#72) yazili ama denetlenmeyen dort birlestirme kurali. Free planinda
// ozel depoda birlestirme engellenemez (KR-055); PR denetimi onler, Dal Koruma Denetimi (B1)
// birlestirmeden sonra kayda gecirir.

// K-28: gereksinim issue'su modul kabulune kadar acik kalir; "Refs" ile baglanir (CONTRIBUTING §5.2).
// #42 bir gereksinimdi ve bir dal commit'indeki kapatma ifadesiyle kapandi (#460). PR govdesi
// gereksinimi kapatmak isterse de ayni sonuc dogardi.
// issues: [{ number, closing, labels: [ad] }]
function requirementClosingProblems(issues) {
  return (issues || [])
    .filter((i) => i.closing && (i.labels || []).includes('tur:gereksinim'))
    .map((i) => `#${i.number} bir gereksinim issue'su (tur:gereksinim); kapatma ifadesiyle baglanamaz. ` +
      'Gereksinim issue\'su "Refs" ile baglanir ve modul kabul edilene kadar acik kalir (CONTRIBUTING §5.2).');
}

// --- Hata kaydinda sinif taramasi (#491) ---
// T1 modul sonu denetimi B-13/C-03: urun hatalarinda sinif yerine tek ornek duzeltildi. #357'de
// onbellek yenilemesi yalnizca gorev ekraninda duzeltildi, ayni sinif #419'da cikti; #373'te
// "Temizle" yolu kapatildi, ayni kok #469'da main'i kirdi. Sablon "Neden yakalanmadi?" diye
// soruyordu, "ayni sinif baska nerede?" diye sormuyordu. Kural: kapatilan her hata kaydinin
// govdesinde ya da bir yorumunda "### Ayni sinif baska nerede?" bolumu bulunur ve Sinif, Tarama,
// Kalici onlem satirlari doludur ("incelenecek" kabul edilmez). Otomatik acilan main kirmizi
// kayitlarinda sablon yoktur; bolum yoruma yazilir. Birden cok yerde varsa en son yazilan gecerlidir.
const CLASS_SCAN_HEADING = /^#{2,4}\s+Aynı sınıf başka nerede\?\s*$/;
const CLASS_SCAN_KEYS = ['Sınıf', 'Tarama', 'Kalıcı önlem'];
// "yok" tek basina gerekce degildir: kalici onlem yoksa nedeni yazilir. "incelenecek" ile
// baslayan deger ("incelenecek — oneri: ...") henuz karar degildir.
const EMPTY_ANSWER = /^(?:_No response_|incelenecek\b.*|yok\.?|[-—.…\s]*)$/i;

// Metindeki son "Ayni sinif baska nerede?" bolumu; yoksa null.
function classScanSection(text) {
  const lines = lf(text || '').split('\n');
  let start = -1;
  lines.forEach((l, i) => { if (CLASS_SCAN_HEADING.test(l)) start = i; });
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#{1,4}\s/.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n');
}

// Bolumdeki eksik ya da bos anahtarlar.
function classScanGaps(section) {
  return CLASS_SCAN_KEYS.filter((key) => {
    const line = section.split('\n').find((l) => l.replace(/^[\s>*-]+/, '').replace(/\*/g, '').startsWith(`${key}:`));
    if (!line) return true;
    const value = line.replace(/\*/g, '').slice(line.replace(/\*/g, '').indexOf(':') + 1).trim();
    return EMPTY_ANSWER.test(value);
  });
}

function isBugIssue(issue) {
  return (issue.labels || []).includes('tur:hata') || /^\[HATA\]/.test(issue.title || '');
}

// issues: [{ number, closing, title, labels, body, comments: [govde] }]
function classScanProblems(issues) {
  const problems = [];
  for (const issue of issues || []) {
    if (!issue.closing || !isBugIssue(issue)) continue;
    const sources = [issue.body, ...(issue.comments || [])].map(classScanSection).filter((s) => s !== null);
    const section = sources.length ? sources[sources.length - 1] : null;
    const gaps = section === null ? CLASS_SCAN_KEYS : classScanGaps(section);
    if (gaps.length) {
      problems.push(`#${issue.number} bir hata kaydi; "Ayni sinif baska nerede?" bolumunde eksik: ${gaps.join(', ')}. ` +
        'Hata kapanmadan once sinifi, taramanin komutu ve sonucu, kalici onlem (ya da yoksa gerekcesi) yazilir (TEC.13 YAKLASIM §2.1, #491).');
    }
  }
  return problems;
}

// --- Hata ve duzeltici kayitta risk defteri baglantisi (#489) ---
// T1 modul sonu denetimi A-03: olay tetikleyicisi (MAN.4 YAKLASIM §2.5) secici isledi; #450,
// #423, #477, KR-151/152 ve #478-#484 deftere girmedi. PR sablonunda risk satiri vardi, issue
// formlarinda yoktu. Kural: kapatilan her [HATA] ve [DUZELTICI] kaydinin govdesinde ya da bir
// yorumunda "### Risk defteri" bolumu bulunur ve deger su ikisinden biridir:
//   - bir ya da daha fazla R-NN: her biri defterde vardir ve o kaydin bolumu bu issue'yu (#N) anar;
//     olay deftere islenmeden kayit kapanmaz;
//   - "risk değil" ve gerekcesi.
// "yeni" acilista kalabilir; kapanista risk deftere eklenmis ve numarasi yazilmis olur.
// Birden cok yerde varsa en son yazilan gecerlidir.
const RISK_HEADING = /^#{2,4}\s+Risk defteri\s*$/;
const NOT_A_RISK = /^risk değil\b[\s—–:,.(-]*(.*)$/isu;

function riskSection(text) {
  const lines = lf(text || '').split('\n');
  let start = -1;
  lines.forEach((l, i) => { if (RISK_HEADING.test(l)) start = i; });
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^#{1,4}\s/.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').replace(/_No response_/g, '').trim();
}

function isCorrectiveIssue(issue) {
  return (issue.labels || []).includes('tur:duzeltici-faaliyet') || /^\[DÜZELTİCİ\]/.test(issue.title || '');
}

// Risk defterinde R-NN bolumu ("### R-NN — ..." basligindan sonraki basliga kadar); yoksa null.
function riskEntry(register, id) {
  const lines = lf(register || '').split('\n');
  const start = lines.findIndex((l) => l.startsWith(`### ${id} `));
  if (start < 0) return null;
  const end = lines.findIndex((l, i) => i > start && /^#{1,3}\s/.test(l));
  return lines.slice(start, end < 0 ? undefined : end).join('\n');
}

// issues: [{ number, closing, title, labels, body, comments: [govde] }]; register: risk defteri metni.
function riskLinkProblems(issues, register) {
  const problems = [];
  for (const issue of issues || []) {
    if (!issue.closing || !(isBugIssue(issue) || isCorrectiveIssue(issue))) continue;
    const kind = isBugIssue(issue) ? 'hata' : 'düzeltici faaliyet';
    const sources = [issue.body, ...(issue.comments || [])].map(riskSection).filter((s) => s !== null);
    const value = sources.length ? sources[sources.length - 1] : '';
    const where = `#${issue.number} bir ${kind} kaydı; "Risk defteri" bölümü`;
    const notRisk = NOT_A_RISK.exec(value);
    if (notRisk) {
      if (notRisk[1].replace(/[\s.…—–-]/g, '').length < 5) problems.push(`${where} "risk değil" diyor ama gerekçesi yok (MAN.4 YAKLAŞIM §2.5, #489).`);
      continue;
    }
    const ids = [...new Set(value.match(/\bR-\d{2,}\b/g) || [])];
    if (!ids.length) {
      problems.push(`${where} ${value ? `"${value.split('\n')[0].slice(0, 40)}" diyor; R-NN ya da "risk değil — gerekçe" olmalı` : 'yok ya da boş'}. ` +
        '"yeni" yalnızca açılışta kalabilir: kapanmadan önce risk deftere eklenir ve numarası yazılır (MAN.4 YAKLAŞIM §2.5, #489).');
      continue;
    }
    for (const id of ids) {
      const entry = riskEntry(register, id);
      if (entry === null) problems.push(`${where} ${id} diyor ama ${id} risk defterinde yok (#489).`);
      else if (!new RegExp(`#${issue.number}\\b`).test(entry)) {
        problems.push(`${where} ${id} diyor ama defterdeki ${id} kaydı #${issue.number}'i anmıyor; olay deftere işlenmeden kayıt kapanmaz (MAN.4 YAKLAŞIM §2.5, #489).`);
      }
    }
  }
  return problems;
}

// K-04: main kirmiziyken ozellik birlestirilmez (CONTRIBUTING §1.1). Kirmizi kaydi
// main-failure-check.yml ve main-health-sweep.mjs acar. Yalnizca "feat" turu durur; duzeltme,
// CI ve belge isleri kirmiziyi gidermek icin gerekir. Kaydi kapatan PR her turde gecer.
const RED_MAIN_TITLES = [/^\[HATA\] main kırmızı: /, /^\[HATA\] main doğrulanmadı: /];

function isRedMainIssue(issue) {
  return RED_MAIN_TITLES.some((p) => p.test(issue.title || ''));
}

// openIssues: [{ number, title }]; closing: PR'in kapattigi issue numaralari.
function redMainProblems(prTitle, openIssues, closing = []) {
  if (!/^feat(\(|!|:)/.test(prTitle || '')) return [];
  const red = (openIssues || []).filter(isRedMainIssue);
  if (red.length === 0 || red.some((i) => closing.includes(i.number))) return [];
  return [`main kirmizi (${red.map((i) => `#${i.number}`).join(', ')}); ozellik PR'i birlestirilmez. ` +
    'Once kirmiziyi gideren duzeltme birlesir; kayit kapaninca bu denetim yeniden calistirilir (CONTRIBUTING §1.1).'];
}

// K-33: tum kalite kapilari gecmeden birlestirilmez (CONTRIBUTING §5, §11). B1, birlesen PR'in
// son commit'indeki denetim calismalarini okur. Ayni ad icin birden cok calisma olur (PR denetimi
// her etiket, milestone ve govde degisikliginde yeniden calisir); en son baslayan (en buyuk id)
// gecerlidir. PR izlenebilirlik denetimi her PR'da calisir; hic yoksa birlestirme denetimsizdir.
const TRACEABILITY_CHECK = 'Baslik, dal adi, milestone ve issue baglantisi';
const PASSING = ['success', 'skipped', 'neutral'];

// checkRuns: [{ id, name, status, conclusion }]. Sorunlu denetimlerin listesini dondurur.
function failedChecks(checkRuns) {
  const latest = new Map();
  for (const run of checkRuns || []) {
    const prev = latest.get(run.name);
    if (!prev || run.id > prev.id) latest.set(run.name, run);
  }
  const problems = [];
  if (!latest.has(TRACEABILITY_CHECK)) problems.push(`"${TRACEABILITY_CHECK}" hic calismamis`);
  for (const run of [...latest.values()].sort((a, b) => a.name.localeCompare(b.name))) {
    if (run.status !== 'completed') problems.push(`"${run.name}" bitmemis (${run.status})`);
    else if (!PASSING.includes(run.conclusion)) problems.push(`"${run.name}" ${run.conclusion}`);
  }
  return problems;
}

// K-48: main gecmisi zorla gonderimle degistirilmez (CONTRIBUTING §11). Gonderim olayinin
// "forced" alani; kaydin basligi ve govdesi. Olay degilse null.
function forcedPushIssue(payload) {
  if (!payload || payload.forced !== true) return null;
  const before = (payload.before || '').slice(0, 7);
  const after = (payload.after || '').slice(0, 7);
  return {
    title: `[DÜZELTİCİ] main'e zorla gönderim yapıldı (${before} → ${after})`,
    body: [
      '## Tespit edilen uygunsuzluk',
      '',
      '`main` dalına zorla gönderim (force-push) yapıldı; geçmiş yeniden yazıldı. Bu, `CONTRIBUTING.md` §11 kuralına aykırıdır (#463).',
      '',
      '| Alan | Değer |',
      '|---|---|',
      `| Önceki uç | ${payload.before || '—'} |`,
      `| Yeni uç | ${payload.after || '—'} |`,
      `| Gönderen | ${(payload.pusher && payload.pusher.name) || '—'} |`,
      '',
      '## Etkisi',
      '',
      '`main`\'den silinen commit\'ler, etiketlerin ve UAT kurulumlarının dayandığı geçmişi bozabilir. Birleşmiş PR\'ların squash commit\'leri kaybolmuş olabilir.',
      '',
      '## Yapılması gerekenler',
      '',
      '- [ ] Önceki uçtan bu yana silinen commit\'ler listelendi (`git log <yeni>..<önceki>`)',
      '- [ ] Kaybolan değişiklik varsa PR ile geri getirildi',
      '- [ ] Etiketlerin ve UAT\'deki sürümün commit\'i hâlâ `main` geçmişinde',
      '- [ ] Neden yapıldığı yazıldı',
      '',
      '> Sunucu tarafı dal koruma Free planında özel depoda kullanılamadığı için bu kontrol **tespit edicidir** (`R-16`).',
    ].join('\n'),
  };
}

// --- Commit ozeti (K-23; CONTRIBUTING §4; #465) ---
//
// Ozet kucuk harfle baslar, sonunda nokta yoktur. Squash birlestirmede main'e PR basligi
// yazilir (depo ayari, #72); bu yuzden kural hem PR basliginda (A22) hem commit-msg
// kancasinda bu islevle uygulanir.
//
// "Kucuk harfle baslar" buyuk harfle baslayan siradan bir sozcugu yasaklar ("Ekle",
// "Dagitan"). Kisaltma ve tanimlayici serbesttir: TLS, A6, ADR-0011, KR-119, HRMS_DEPLOYER,
// İK'ya. Ozel adlar asagidaki listededir; liste bilincli olarak kisa tutulur.
const PROPER_NOUNS = new Set(['Bilgi', 'Profilim', 'Excel', 'Word', 'Docker', 'Playwright', 'Vitest', 'Serilog', 'Ubuntu', 'Windows', 'Webmin', 'Üst']);
const SUBJECT_PREFIX = /^[a-z]+(\([^)]*\))?!?: /;

function subjectProblems(subject) {
  const text = String(subject || '').trim();
  const prefix = SUBJECT_PREFIX.exec(text);
  if (!prefix) return []; // bicim A22/kanca bicim denetiminin isidir
  const summary = text.slice(prefix[0].length).replace(/(\s*\(#\d+\))+\s*$/, '').trim();
  const problems = [];
  if (/\.$/.test(summary)) {
    problems.push(`Özet nokta ile bitiyor: "${summary}". Sondaki nokta kaldırılır (CONTRIBUTING §4).`);
  }
  const word = (summary.split(/\s/)[0] || '').split(/['’]/)[0].replace(/[,:;]+$/, '');
  if (/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]+$/u.test(word) && !PROPER_NOUNS.has(word)) {
    problems.push(`Özet büyük harfle başlıyor: "${word}". Küçük harfle başlar; kısaltma ve özel ad serbesttir (CONTRIBUTING §4).`);
  }
  return problems;
}

module.exports = {
  subjectProblems,
  SIZE_LIMIT,
  TRACEABILITY_CHECK,
  requirementClosingProblems,
  classScanSection,
  classScanProblems,
  riskSection,
  riskLinkProblems,
  isRedMainIssue,
  redMainProblems,
  failedChecks,
  forcedPushIssue,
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
  REVIEW_AREAS,
  changedAreas,
  areaNames,
  reviewNoteText,
  mentionedAreas,
  reviewNoteWarnings,
  linkedIssues,
  issueMilestoneProblems,
};
