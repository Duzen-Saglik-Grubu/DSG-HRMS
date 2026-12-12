// Belge tutarliligi denetimi (MAN.6 / TEC.3; #214, denetim A-06 ve TEC.3-7)
//
// On yedi kural denetlenir; 3-17 sonradan eklendi, ayrintisi kendi bolumunde:
//   1. "Son guncelleme" basligi, degisiklik gecmisinin en yeni satirindan eski olamaz
//      (harita bolum 4.4, MAN.6 YAKLASIM bolum 2.1). docs/ altindaki her .md dosyasinda, hem
//      basinda "**Son guncelleme:** YYYY-AA-GG" hem sonunda "Degisiklik Gecmisi"
//      tablosu ("| YYYY-AA-GG | surum | ...") olan belgeler denetlenir.
//   2. SYG-*.md bolum 1 ozet sayimlari bolum 4 tablosundan (ve bolum 5 KPO tablosundan) yeniden
//      hesaplananla ayni. bolum 1'de taninmayan bir satir varsa denetim duser: sayilmayan
//      bir satir, denetleniyormus gibi gorunmemelidir; betik genisletilir.
//   3. ADR'ler: dizin <-> degisiklik gecmisi, gecmis <-> baslik karar listesi, KR-099
//      siniflandirmasi ve revize edilen paydas gereksinimine dayanan ADR'nin karari anmasi.
//   4. SYG §2.5 her SYG'yi tahsis eder; §2.2 ve §2.5'teki yollar depoda var (#389).
//   5. PG §2 degisiklik talebi sayisi degisiklik gecmisiyle ayni (#392).
//   6. ADR-0011 §6 kalite kapilari listesi is akislariyla ayni: is akislari, cagirdiklari
//      betikler ve npm esigi listede (#413); zamanlamalar (cron) iki yonlu ayni (#500).
//   7. Yordamlar "docker compose ... restart" yazmaz: restart ortam dosyasini yeniden okumaz (#423).
//   8. Belgelerdeki sunucu yollari kurulumun aktardigi dizinlerde (#446); runbook "Yer" tablolarindaki
//      sunucu yollari oge listesinde veya bilgi defterinde (8b, #490).
//   9. Kural denetim envanteri CONTRIBUTING'in her bolumunu kapsar; anilan kapilar ADR-0011 §6'da (#72).
//  10. Yasayan her belgede "Son guncelleme" ve degisiklik gecmisi VAR (#465, K-40); kural 1 yalnizca
//      ikisi de olan belgeyi denetler, eksik olan sessizce kapsam disinda kalirdi.
//  11. Kisisel veri icerebilecek dosya turleri yalnizca imzali kayit klasorlerinde (#465, K-44).
//  12. Her "certbot certonly" komutu --deploy-hook icerir; yoksa yenilenen sertifika nginx'e
//      kopyalanmaz (#386).
//  13. Her belge bir "# " basligiyla baslar; betikle yapilan bir duzenleme metni dosyanin
//      basina yazarsa yakalanir (#485).
//  14. Durum raporlari: en yenisi disindaki her raporun "Iletim kaydi" satiri tarihle baslar;
//      yeni rapor eklenirken oncekinin iletimi bos kalamaz (#487).
//  15. Her vX.Y.0 etiketini ve commit'ini bir entegrasyon raporu anar; SYG'deki sema denetiminin
//      LOGO tablolari TEC.8 YAKLASIM §2'de (#488).
//  16. Karar ve gecmis tutarliligi: "Degistirildi → KR-x" bagi, degisiklik talebiyle gelen kararin
//      KR-099 siniflandirmasi, gecmis tablolarinda surum ve tarih sirasi, SYG basligi (#495).
//  17. Kabul kaniti: adaydan sonraki uygulama duzeltmeleri kabul raporunda, anilan raporlar 1.x,
//      form basliklari plandan aynen (#486).
//
// Neden otomatik? 13.10.2026 modul sonu denetiminde 13 belgenin basligi gecmisin
// gerisindeydi ve SYG bolum 1 sayimlari iki degisiklik talebi sonrasinda bayatti. Yazili
// ama denetlenmeyen kurallar birkac gun icinde asindi (MAN.8 Ek A, O-3 ve A-06).
//
// Denetimin KENDISI once sinanir (requirement-traceability-check.mjs gibi): gercek bir
// belgenin basligi eskitilir ve gercek SYG'den bir satir silinir; denetim ikisini de
// yakalamalidir. Hicbir belge bulunamazsa veya hicbir satir eslesmezse denetim duser;
// bozuk bir ifade her seyi gecirip kapi calisiyor gibi gorunemez.
//
// Kapsam disi: docs/TSE_*, docs/TS_*, docs/NetGSM* (lisansli/harici) ve git'in yok
// saydigi dosyalar.
//
// Kullanim: node .github/scripts/doc-consistency-check.mjs [kok-dizin]

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.argv[2] ?? '.';
const EXCLUDED = /^docs\/(TSE_|TS_|NetGSM)/;
const SYSTEM_DIR = 'docs/33061/TEC.3-sistem-yazilim-gereksinimleri/gereksinimler';
const STAKEHOLDER_DIR = 'docs/33061/TEC.2-paydas-ihtiyac-ve-gereksinimleri/paydas-gereksinimleri';
// Bu sayidan az belge denetlenirse kapsama bozulmus demektir (14.10.2026: 40'tan fazla).
const MIN_DATED_DOCS = 20;

// ------------------------------------------------------------------ 1. tarih kurali

/** Baslik bolgesindeki (ilk "## " basligindan onceki) "Son guncelleme" tarihi. */
export function headerDate(text) {
  const head = text.split(/^## /m)[0];
  return /^\*\*Son güncelleme:\*\*\s*(\d{4}-\d{2}-\d{2})/m.exec(head)?.[1] ?? null;
}

/** "Degisiklik Gecmisi" bolumundeki satirlarin tarihleri ("| 2026-10-14 | 1.2 | ..."). */
export function historyDates(text) {
  const lines = text.split('\n');
  let start = -1;
  let level = 0;
  lines.forEach((line, i) => {
    const m = /^(#{1,6})\s+.*(değişiklik|revizyon)\s+geçmişi/i.exec(line);
    if (m) { start = i; level = m[1].length; }
  });
  if (start < 0) return [];
  const dates = [];
  for (let i = start + 1; i < lines.length; i++) {
    const h = /^(#{1,6})\s/.exec(lines[i]);
    if (h && h[1].length <= level) break;
    const m = /^\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*\**v?\d+(?:\.\d+)*/.exec(lines[i]);
    if (m) dates.push(m[1]);
  }
  return dates;
}

/** Tarih kurali; belge denetim kapsamindaysa { checked: true, error? } dondurur. */
export function checkDates(path, text) {
  const header = headerDate(text);
  const dates = historyDates(text);
  if (!header || !dates.length) return { checked: false };
  const latest = dates.reduce((a, b) => (b > a ? b : a));
  if (header < latest) {
    return { checked: true, error: `${path}: "Son güncelleme" ${header}, değişiklik geçmişinin son satırı ${latest}` };
  }
  return { checked: true };
}

// ------------------------------------------------------------------ 2. SYG bolum 1 sayimlari

function section(text, number) {
  const m = new RegExp(`^## ${number}\\.[^\\n]*\\n([\\s\\S]*?)(?=^## )`, 'm').exec(text);
  return m ? m[1] : null;
}

/** SYG bolum 1 sayimlarini bolum 4 ve bolum 5'ten yeniden hesaplar; farklari dondurur. */
export function checkSummary(module, systemDoc, stakeholderDoc) {
  const errors = [];
  const summary = section(systemDoc, 1);
  if (!summary) return [`SYG-${module}: §1 Özet bölümü bulunamadı`];

  const rows = [...systemDoc.matchAll(new RegExp(`^\\| \\*\\*SYG-${module}-\\d{3}\\*\\* \\|(.*)$`, 'gm'))].map((m) => {
    const cells = m[1].split(' | ');
    return {
      type: (cells[1] ?? '').trim(),
      sources: (cells[2] ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      method: (cells[3] ?? '').trim(),
      parameter: (cells[4] ?? '').replace(/\|\s*$/, '').trim(),
    };
  });
  if (!rows.length) return [`SYG-${module}: §4'te gereksinim satırı bulunamadı`];

  const stakeholderIds = new Set([...stakeholderDoc.matchAll(new RegExp(`^\\| \\*\\*((?:REQ|PG)-${module}-\\d+)\\*\\*`, 'gm'))].map((m) => m[1]));
  const covered = new Set(rows.flatMap((r) => r.sources).filter((s) => stakeholderIds.has(s)));
  const kpoCount = [...systemDoc.matchAll(new RegExp(`^\\| \\*\\*KPÖ-${module}-\\d+\\*\\*`, 'gm'))].length;
  const count = (key, value) => rows.filter((r) => r[key] === value).length;

  // "| Etiket | **81** |" veya "| Etiket | 56 / 56 |"; [ \t] satir sonunu asmaz.
  const listed = [...summary.matchAll(/^\|[ \t]*([^|\n]+?)[ \t]*\|[ \t]*\**[ \t]*(\d[\d \t/]*?)[ \t]*\**[ \t]*\|[ \t]*$/gm)];
  if (!listed.length) return [`SYG-${module}: §1 tablosunda sayım satırı bulunamadı`];

  const seenTypes = new Set();
  const seenMethods = new Set();
  for (const [, label, value] of listed) {
    let expected;
    let m;
    if (label === 'Sistem gereksinimi') expected = String(rows.length);
    else if (label === 'Karşılanan paydaş gereksinimi') expected = `${covered.size} / ${stakeholderIds.size}`;
    else if (label === 'Parametreye bağlı') expected = String(rows.filter((r) => r.parameter && r.parameter !== '—').length);
    else if (label === 'Kritik performans ölçütü') expected = String(kpoCount);
    else if ((m = /^Tür — (.+)$/.exec(label))) { seenTypes.add(m[1]); expected = String(count('type', m[1])); }
    else if ((m = /^Doğrulama — (.+)$/.exec(label))) { seenMethods.add(m[1]); expected = String(count('method', m[1])); }
    else { errors.push(`SYG-${module} §1: "${label}" satırı tanınmıyor; denetim betiğine eklenmeli`); continue; }
    if (value.replace(/\s+/g, ' ').trim() !== expected) {
      errors.push(`SYG-${module} §1: "${label}" = ${value.trim()}; §4'ten hesaplanan ${expected}`);
    }
  }
  for (const t of new Set(rows.map((r) => r.type))) {
    if (!seenTypes.has(t)) errors.push(`SYG-${module} §1: "Tür — ${t}" satırı yok (§4'te ${count('type', t)} madde)`);
  }
  for (const v of new Set(rows.map((r) => r.method))) {
    if (!seenMethods.has(v)) errors.push(`SYG-${module} §1: "Doğrulama — ${v}" satırı yok (§4'te ${count('method', v)} madde)`);
  }
  return errors;
}

// ------------------------------------------------------------------ 3. ADR'ler ve kararlar (#389)
//
// ADR'ler T3'te iki kez, T1'de ucuncu kez kararlarin gerisinde kaldi (TEC.5-9): dizin bes ADR'de
// bayatti, ADR-0022 KR-132'yi ve KR-131'i yansitmiyordu, KR-099 siniflandirmasi yapilmamisti.
// #212 maddeleri tek tek kapatti; kopyalar arasinda otomatik bag yoktu. Dort kural:
//   a. Dizin (docs/adr/README.md): her ADR'nin satiri var; "Son degisiklik" = gecmisin son satiri.
//   b. ADR gecmisinde anilan her KR, ADR basligindaki "Karar defteri karsiligi" satirinda da var
//      (KR-099 yordam kuralidir, karar degildir; sayilmaz).
//   c. KR-099 siniflandirmasi: "ADR-NNNN ... bu kararla revize edildi" diyen karar ya yeni bir
//      ADR'yle ("Degistirdigi: ADR-NNNN" basligi ve karar basligin listesinde) ya da ADR-NNNN
//      gecmisinde karari anan satirda "KR-099" gerekcesiyle kayitlidir.
//   d. "bu kararla revize edildi" diyen kararin revize ettigi PG kimligi bir ADR'nin "Ilgili
//      gereksinimler" basliginda varsa, o ADR karari anar (KR-132 -> ADR-0022 §3 boyle kaydi).
const ADR_HISTORY = /^\| (\d{4}-\d{2}-\d{2}) \| ([\d.]+) \|/;
const KR_SINCE_099 = (id) => Number(id.slice(3)) > 99; // siniflandirma kurali KR-099'la basladi

function headerLine(text, label) {
  return (text.match(new RegExp(`^\\*\\*${label}:\\*\\*.*$`, 'm')) || [''])[0];
}

// "PG-PERS-17, 21, 24–27" -> PG-PERS-17, PG-PERS-21, PG-PERS-24 ... PG-PERS-27
function pgIds(text) {
  const out = new Set();
  for (const m of text.matchAll(/PG-([A-Z]+)-([\d\s,–-]+)/g)) {
    for (const part of m[2].split(',')) {
      const r = part.trim().match(/^(\d+)(?:\s*[–-]\s*(\d+))?$/);
      if (!r) break;
      const last = r[2] ? Number(r[2]) : Number(r[1]);
      for (let i = Number(r[1]); i <= last; i++) out.add(`PG-${m[1]}-${String(i).padStart(2, '0')}`);
    }
  }
  return out;
}

// adrs: [{ id, file, text }]; register: karar defteri metni. Hata iletileri dondurur.
function checkAdrs(readme, adrs, register) {
  const errors = [];
  const readmeLines = readme.split('\n');
  for (const adr of adrs) {
    const history = adr.text.split('\n').filter((l) => ADR_HISTORY.test(l));
    const last = history.at(-1)?.match(ADR_HISTORY);
    // a. dizin
    const row = readmeLines.find((l) => l.includes(`](${adr.file})`));
    if (!row) {
      errors.push(`${adr.id}: dizinde (docs/adr/README.md) satırı yok`);
    } else if (last) {
      const cell = row.split('|')[4]?.trim();
      const expected = `${last[1]} (${last[2]})`;
      if (cell !== expected) errors.push(`${adr.id}: dizinde "Son değişiklik" ${cell}, değişiklik geçmişinin son satırı ${expected}`);
    }
    // b. baslik
    const header = headerLine(adr.text, 'Karar defteri karşılığı');
    const cited = new Set(history.join('\n').match(/KR-\d{3}/g) || []);
    cited.delete('KR-099');
    const missing = [...cited].filter((kr) => !header.includes(kr));
    if (missing.length) errors.push(`${adr.id}: değişiklik geçmişinde anılan ${missing.join(', ')} başlıktaki "Karar defteri karşılığı" satırında yok`);
  }
  const byId = new Map(adrs.map((a) => [a.id, a]));
  for (const line of register.split('\n').filter((l) => /^\| KR-\d{3} \|/.test(l))) {
    const kr = line.slice(2, 8);
    const decision = line.split('|')[4] || '';
    if (!/bu kararla revize/.test(decision)) continue;
    // c. KR-099 siniflandirmasi
    if (KR_SINCE_099(kr)) {
      for (const target of new Set(decision.match(/ADR-\d{4}/g) || [])) {
        const asNewAdr = adrs.some((a) => a.id !== target
          && headerLine(a.text, 'Değiştirdiği').includes(target)
          && headerLine(a.text, 'Karar defteri karşılığı').includes(kr));
        const inPlace = byId.get(target)?.text.split('\n')
          .some((l) => ADR_HISTORY.test(l) && l.includes(kr) && l.includes('KR-099'));
        if (!asNewAdr && !inPlace) {
          errors.push(`${kr}: ${target}'ü revize ediyor ama KR-099 sınıflandırması yok — yeni ADR ("Değiştirdiği: ${target}") ya da ${target} geçmişinde "KR-099" gerekçeli satır`);
        }
      }
    }
    // d. PG -> ADR bagi
    const revised = pgIds(decision);
    for (const adr of adrs) {
      const related = pgIds(headerLine(adr.text, 'İlgili gereksinimler'));
      const hit = [...revised].filter((pg) => related.has(pg));
      if (hit.length && !adr.text.includes(kr)) {
        errors.push(`${kr}: ${hit.join(', ')} revize edildi; ${adr.id} bu gereksinime dayanıyor ama kararı anmıyor (metin bayat olabilir)`);
      }
    }
  }
  return errors;
}

// ------------------------------------------------------------------ 4. SYG tahsisi koda bagli (#389)
//
// SYG-PERS §2.2'deki konumlar planlandigi gibi kaldi, kod baska yerde kuruldu
// (`Infrastructure/Security` hic olmadi); §2.5 dosya duzeyi tahsis bos kaldi (TEC.5-11). Iki kural:
//   a. Bolum 4'teki her gereksinimin bolum 2.5'te bir satiri var.
//   b. Bolum 2.2 ve 2.5'te ters tirnak icindeki her yol depoda var. Kisaltmalar (Api/, App/,
//      Dom/, Inf/, T/, F/, FP/, FI/) acilir; yalniz dosya adi ("Person.cs") depoda bir yerde aranir.
const PATH_PREFIXES = [
  ['Api/', 'src/backend/Dsg.Hrms.Api/'], ['App/', 'src/backend/Dsg.Hrms.Application/'],
  ['Dom/', 'src/backend/Dsg.Hrms.Domain/'], ['Inf/', 'src/backend/Dsg.Hrms.Infrastructure/'],
  ['T/', 'src/backend/tests/'], ['FP/', 'src/frontend/dsg-hrms-web/src/features/personnel/'],
  ['FI/', 'src/frontend/dsg-hrms-web/src/features/identity/'], ['F/', 'src/frontend/dsg-hrms-web/src/'],
  ['Dsg.Hrms.', 'src/backend/Dsg.Hrms.'], ['features/', 'src/frontend/dsg-hrms-web/src/features/'],
  // SYG-KMLK §2.2 frontend yollarini src/ kokune gore yazar ("shared/auth/", "app/").
  ['shared/', 'src/frontend/dsg-hrms-web/src/shared/'], ['app/', 'src/frontend/dsg-hrms-web/src/app/'],
];
const FILE_EXT = /\.(cs|ts|tsx|sql|md|json|sh|yml)$/;

function subsection(text, heading, next) {
  const start = text.indexOf(heading);
  if (start < 0) return '';
  const end = text.indexOf(next, start + heading.length);
  return text.slice(start, end < 0 ? undefined : end);
}

// index: { files: Set, dirs: Set, names: Set } — depodaki yollar.
function checkAllocation(module, text, index) {
  const errors = [];
  const s22 = subsection(text, '### 2.2', '\n### ');
  const s25 = subsection(text, '### 2.5', '\n## ');
  if (!s25) return [`SYG-${module}: §2.5 bulunamadı`];
  const allocated = new Set([...s25.matchAll(new RegExp(`^\\| SYG-${module}-(\\d{3}) \\|`, 'gm'))].map((m) => m[1]));
  const required = [...text.matchAll(new RegExp(`^\\| \\*\\*SYG-${module}-(\\d{3})\\*\\* \\|`, 'gm'))].map((m) => m[1]);
  const missing = required.filter((n) => !allocated.has(n));
  if (missing.length) errors.push(`SYG-${module}: §4'teki ${missing.length} gereksinim §2.5'te yok: ${missing.map((n) => `SYG-${module}-${n}`).join(', ')}`);
  // Yalnizca tablo satirlari; aciklama paragraflari ornek kisaltma tasir ("`Api/`").
  const rows = (s22 + '\n' + s25).split('\n').filter((l) => l.startsWith('| ') && !/^\|\s*-/.test(l));
  for (const token of new Set(rows.flatMap((l) => [...l.matchAll(/`([^`\s]+)`/g)].map((m) => m[1])))) {
    const looksLikePath = (token.includes('/') && !token.startsWith('/')) || FILE_EXT.test(token);
    if (!looksLikePath || /^(personnel|reference|notification|audit)\./.test(token)) continue;
    // Onek, sondaki "/" silinmeden eslenir ("app/" -> F/app).
    const prefix = PATH_PREFIXES.find(([p]) => token.startsWith(p));
    const path = (prefix ? prefix[1] + token.slice(prefix[0].length) : token).replace(/\/$/, '');
    const ok = path.includes('/')
      ? index.files.has(path) || index.dirs.has(path)
      : index.names.has(path);
    if (!ok) errors.push(`SYG-${module}: §2.2/§2.5'teki yol depoda yok: ${token}`);
  }
  return errors;
}

// ------------------------------------------------------------------ 5. PG §2 degisiklik talebi sayimi (#392)
//
// PG-PERS §2 "Onaydan sonraki degisiklik talebi: 2" diyordu; gecmiste dort talep vardi
// (#333, #355 eklenmemisti; TEC.2-8). Ayni bayatlik 13.10'da PG-KMLK'de de gorulmustu.
// Kural: degisiklik gecmisinde "Degisiklik talebi #N" olarak gecen her talep §2 satirinda
// listelenir ve satirdaki sayi listedeki talep sayisina esittir.
function checkChangeRequestSummary(name, text) {
  const row = text.split('\n').find((l) => l.startsWith('| Onaydan sonraki değişiklik talebi |'));
  if (!row) return [];
  const cell = row.split('|')[2] || '';
  // Bicim: "N (#a: ...; #b: ...) — not". Talepler yalnizca sayinin ardindaki parantezden okunur;
  // nottaki baska issue numaralari ("#387") talep sayilmaz.
  const head = cell.match(/^\s*(\d+)\s*\(([^)]*)\)/);
  const count = Number(head?.[1]);
  const listed = new Set([...(head?.[2] ?? '').matchAll(/#(\d+)/g)].map((m) => m[1]));
  const history = text.split('\n').filter((l) => /^\| \d{4}-\d{2}-\d{2} \| [\d.]+ \|/.test(l)).join('\n');
  const inHistory = new Set([...history.matchAll(/[Dd]eğişiklik talebi #(\d+)/g)].map((m) => m[1]));
  const errors = [];
  const missing = [...inHistory].filter((n) => !listed.has(n));
  if (missing.length) errors.push(`${name}: değişiklik geçmişindeki talep §2'de yok: ${missing.map((n) => '#' + n).join(', ')}`);
  if (count !== listed.size) errors.push(`${name}: §2 "${count}" diyor, listede ${listed.size} talep var`);
  return errors;
}

// ------------------------------------------------------------------ 6. Kalite kapilari listesi (#413)
//
// ADR-0011 §6 kalite kapilarinin TEK listesidir ve "yeni kapi eklendiginde liste ayni PR'da
// guncellenir" der. Kural yalnizca metindeydi: 15.10-15.11.2026 arasinda dokuz kapi eklendi
// veya degisti, hicbiri listeye yazilmadi; npm esigi "high"dan "moderate"e indigi halde A5
// "yuksek ve ustu" diyordu (#413).
// Kural: (a) her is akisi dosyasi, (b) is akislarinin cagirdigi her .github/scripts betigi
// ve (c) is akislarindaki "npm audit --audit-level=X" ya da "npm-audit-gate.mjs --audit-level=X"
// ifadesi §6'da aynen gecer (kapi #434'te betige tasindi, KR-149).
const GATE_ADR = 'docs/adr/ADR-0011-test-stratejisi.md';
const WORKFLOW_DIR = '.github/workflows';

function gateSection(adrText) {
  const start = adrText.indexOf('### 6. Kalite kapıları');
  const end = adrText.indexOf('\n### 7.', start);
  return start < 0 ? '' : adrText.slice(start, end < 0 ? undefined : end);
}

function checkGateList(adrText, workflows) {
  const listed = gateSection(adrText);
  if (!listed) return [`${GATE_ADR}: "### 6. Kalite kapıları" bölümü bulunamadı`];
  const errors = [];
  for (const { name, text } of workflows) {
    if (!listed.includes(name)) errors.push(`iş akışı listede yok: ${name}`);
    for (const m of text.matchAll(/scripts\/([A-Za-z0-9._-]+\.(?:mjs|cjs|js|sh))/g)) {
      if (!listed.includes(m[1])) errors.push(`${name} çağırıyor, listede yok: ${m[1]}`);
    }
    for (const m of text.matchAll(/npm(?: audit|-audit-gate.mjs) (--audit-level=[a-z]+)/g)) {
      if (!listed.includes(m[1])) errors.push(`${name} "${m[0]}" kullanıyor; §6 başka eşik yazıyor`);
    }
  }
  // (d) Zamanlamalar iki yonlu (#500): is akisindaki her "cron: '...'" §6'da aynen gecer ve
  // §6'da yazilan her zamanlama bir is akisinda vardir. Ikinci yon, main'i her sabah yeniden
  // sinayan CI zamanlamasinin (R-29) sessizce silinmesini yakalar.
  const crons = (text) => [...text.matchAll(/cron: '([^']+)'/g)].map((m) => m[1]);
  const inWorkflows = new Set(workflows.flatMap(({ text }) => crons(text)));
  for (const { name, text } of workflows) {
    for (const c of crons(text)) {
      if (!listed.includes(`cron: '${c}'`)) errors.push(`${name} zamanlaması listede yok: cron: '${c}'`);
    }
  }
  for (const c of crons(listed)) {
    if (!inWorkflows.has(c)) errors.push(`§6 zamanlaması hiçbir iş akışında yok: cron: '${c}'`);
  }
  return [...new Set(errors)];
}

// ------------------------------------------------------------------ 7. compose restart yasagi (#423)
//
// "docker compose restart" kapsayiciyi yeniden olusturmaz; ortam dosyasindaki degisiklik
// (izin listesi, anahtar yuvasi) uygulanmaz. UAT runbook'u 15.11.2026'ya kadar "Yeniden
// baslat" icin bunu yaziyordu; izin listesi guncellendigi halde IK'ya e-posta gitmedi (#423) ve
// anahtar dondurme yordami (§5.1) yeni anahtari yuklemeyecekti. Dogrusu "up -d": yapilandirmasi
// degisen kapsayiciyi yeniden olusturur.
const RESTART = /docker compose\b[^\n`|]*\srestart\b/;

function checkComposeRestart(files) {
  return files.filter(({ text }) => RESTART.test(text))
    .map(({ path }) => `${path}: "docker compose ... restart" ortam dosyasını yeniden okumaz; "up -d" yazın`);
}

// ------------------------------------------------------------------ 8. sunucu yollari kuruluma bagli (#446)
//
// Belgelerdeki "/opt/dsg-hrms/<ad>" yollari ve "cd /opt/dsg-hrms" ile baslayan kod blogunda
// calistirilan betikler (bash x/..., ./x/...) sunucuda bulunmalidir. Sunucuya yalnizca
// deploy-uat.sh'nin "git archive" listesi gider; geri kalani betiklerin sunucuda yazdigi
// dosyalardir. Yuk betiklerinin README'si "kurulum betik kaynagini koyar" diyordu ama tools/
// aktarilmiyordu; ilk kullanimda (18.11.2026, rc.1 KPO olcumu) ilk komut dustu (#446).
const SERVER_DIR = '/opt/dsg-hrms';
// Kurulum ve geri donus betiklerinin sunucuda yazdigi veya elle kurulan yollar (runbook §2).
const SERVER_WRITTEN = ['secrets', 'tls', 'VERSION', 'deployments.log', 'sema.sql', 'yedek-'];

function archivedPaths(deployScript) {
  const m = deployScript.match(/git archive --format=tar\.gz "\$COMMIT" ([^\\|\n]+)/);
  return m ? m[1].trim().split(/\s+/) : [];
}

function checkServerPaths(files, archived) {
  const topOk = (top) => archived.some((a) => a === top || a.startsWith(`${top}/`) || top.startsWith(`${a}/`));
  const errors = [];
  for (const { path, text } of files) {
    for (const m of text.matchAll(/\/opt\/dsg-hrms\/([A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)?)/g)) {
      const name = m[1];
      if (SERVER_WRITTEN.some((w) => name.startsWith(w))) continue;
      if (!topOk(name)) errors.push(`${path}: ${SERVER_DIR}/${name} kurulumla sunucuya gitmiyor (deploy-uat.sh git archive)`);
    }
    for (const block of text.match(/```[^\n]*\n[\s\S]*?```/g) ?? []) {
      const lines = block.split('\n');
      const at = lines.findIndex((l) => new RegExp(`^\\s*cd ${SERVER_DIR}\\s*$`).test(l));
      if (at < 0) continue;
      for (const line of lines.slice(at + 1)) {
        const run = line.match(/^\s*(?:(?:bash|sh|node)\s+|\.\/)([A-Za-z0-9._-]+\/[A-Za-z0-9._-]+)/);
        if (run && !topOk(run[1])) errors.push(`${path}: "${line.trim()}" sunucuda yok; ${run[1].split('/')[0]}/ kurulumla aktarılmıyor (deploy-uat.sh git archive)`);
      }
    }
  }
  return [...new Set(errors)];
}

// 8b. Runbook "Yer" tablolarindaki sunucu yollari kayitli (#490, T1 modul sonu denetimi A-05).
// Runbook'ta yeri yazilan bir sunucu dosyasi oge listesinde (MAN.5) ya da bilgi defterinde
// (MAN.6) yoksa sahibi, degisiklik yolu ve denetimi de yoktur. 01.12.2026 sapmasinin kaynagi
// tam boyle bir dosyaydi: certbot'un yenileme yapilandirmasi listede yoktu ve elle degisti (#386).
// Kural: runbook'ta basliginda "Yer" sutunu olan her tablonun o sutunundaki her mutlak sunucu
// yolu, kendisi ya da ust dizinlerinden biri ("/" ile biten, ters tirnak icinde) iki belgeden
// birinde aynen gecer. Uygulama dizininin kendisi ust dizin sayilmaz; altindaki her dosya
// adiyla yazilir, yoksa kural hicbir sey yakalamazdi.
const LOCATION_DOC = 'docs/33061/TEC.10-gecis/uat-ortami-kurulum-runbook.md';
const LOCATION_REGISTERS = [
  'docs/33061/MAN.5-konfigurasyon-yonetimi/konfigurasyon-ogeleri.md',
  'docs/33061/MAN.6-bilgi-yonetimi/bilgi-kayit-defteri.md',
];

function locationTablePaths(text) {
  const lines = text.split('\n');
  const found = [];
  let col = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.startsWith('|')) { col = -1; continue; }
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (col < 0) {
      const k = cells.indexOf('Yer');
      if (k >= 0 && lines[i + 1]?.startsWith('|---')) { col = k; i++; }
      continue;
    }
    for (const m of (cells[col] ?? '').matchAll(/`(\/(?:etc|opt|usr|var|srv|root|home)\/[^`\s]*)`/g)) {
      found.push({ line: i + 1, path: m[1] });
    }
  }
  return found;
}

function checkLocationTables(path, text, registers) {
  const registered = (p) => {
    const bare = p.replace(/\/$/, '');
    if (registers.includes(`\`${bare}\``) || registers.includes(`\`${bare}/\``)) return true;
    const parts = bare.split('/').filter(Boolean);
    for (let n = parts.length - 1; n >= 2; n--) {
      const dir = `/${parts.slice(0, n).join('/')}/`;
      if (dir === `${SERVER_DIR}/`) break;
      if (registers.includes(`\`${dir}\``)) return true;
    }
    return false;
  };
  return locationTablePaths(text).filter(({ path: p }) => !registered(p))
    .map(({ line, path: p }) => `${path}:${line}: ${p} öğe listesinde ve bilgi defterinde yok`);
}

// ------------------------------------------------------------------ 9. kural denetim envanteri (#72)
//
// CONTRIBUTING'deki her kuralin nasil denetlendigi MAN.8 envanterinde tek tabloda tutulur.
// Envanter yazildigi gun dogrudur; CONTRIBUTING'e bolum eklenip envantere satir eklenmezse
// yeni kural yine "yazili ama kimse bakmiyor" durumuna duser (#17, #44, #67, #438, #460).
// Kural: (a) CONTRIBUTING'in numarali her bolumu (## N. / ### N.N) envanterin "Bolum"
// sutununda en az bir kez gecer; (b) "Kapi / dayanak" sutununda anilan her A/B kapisi
// ADR-0011 §6'da vardir; (c) kural numaralari (K-NN) tekrar etmez. Yonetim kurallari (Y-NN, #487)
// (b) ve (c)'ye girer; bolumleri CONTRIBUTING'in degil, YAKLASIM belgelerinindir.
const RULE_INVENTORY = 'docs/33061/MAN.8-kalite-guvence/kural-denetim-envanteri.md';

function checkRuleInventory(contributing, inventory, adrText) {
  const sections = [...contributing.matchAll(/^#{2,3} (\d+(?:\.\d+)?)\.? /gm)].map((m) => m[1]);
  const rows = inventory.split('\n').filter((l) => /^\| [KY]-\d+ \|/.test(l)).map((l) => l.split('|').map((c) => c.trim()));
  const errors = [];
  if (sections.length === 0) errors.push('CONTRIBUTING.md: numaralı bölüm bulunamadı');
  if (rows.length === 0) errors.push(`${RULE_INVENTORY}: kural satırı (| K-NN |) bulunamadı`);
  const cited = new Set(rows.filter((r) => r[1].startsWith('K-')).flatMap((r) => [...(r[3] ?? '').matchAll(/§(\d+(?:\.\d+)?)/g)].map((m) => m[1])));
  for (const s of sections) {
    if (!cited.has(s)) errors.push(`CONTRIBUTING §${s} envanterde yok; kuralları için satır eklenir`);
  }
  const gates = gateSection(adrText);
  for (const r of rows) {
    for (const m of (r[5] ?? '').matchAll(/\b([AB]\d+)\b/g)) {
      if (!gates.includes(`| ${m[1]} |`)) errors.push(`${r[1]}: ${m[1]} ADR-0011 §6 listesinde yok`);
    }
  }
  const seen = new Set();
  for (const r of rows) {
    if (seen.has(r[1])) errors.push(`${r[1]} iki kez kullanılmış`);
    seen.add(r[1]);
  }
  return [...new Set(errors)];
}

// ------------------------------------------------------------------ 10. yasayan belge basligi (#465)
//
// Kural (CONTRIBUTING §8, harita §4.4): her belgede basta "Son guncelleme", sonda degisiklik
// gecmisi bulunur. Kural 1 tarihleri karsilastirir ama ikisinden biri eksik belgeyi denetlemez.
// Muaf: tarihli kayit ve raporlar (kayitlar/, raporlar/; tarih dosya adindadir), sablonlar
// (docs/sablonlar/, SABLON-*.md) ve ADR'ler (son degisiklik tarihi ADR dizinindedir; kural 3a denetler).
const LIVING_EXEMPT = /(^|\/)(kayitlar|raporlar)\/|^docs\/sablonlar\/|^docs\/adr\/ADR-\d{4}-|(^|\/)SABLON-[^/]*\.md$/;

export function livingDocProblems(path, text) {
  if (LIVING_EXEMPT.test(path)) return [];
  const missing = [];
  if (!headerDate(text)) missing.push('"**Son güncelleme:** YYYY-AA-GG" satırı');
  if (!historyDates(text).length) missing.push('"Değişiklik Geçmişi" tablosu');
  return missing.length ? [`${path}: ${missing.join(' ve ')} yok`] : [];
}

// ------------------------------------------------------------------ 11. veri dosyalari (#465)
//
// Kisisel veri iceren bir tablo veya belge depoya bir kez girerse git gecmisinden silinmesi
// zordur (CONTRIBUTING §8, §11; K-44). Bu turler yalnizca imzali form kayitlarinin klasorunde
// (docs/33061/<surec>/kayitlar/) bulunabilir; calisma dosyalari depo disinda tutulur.
// Icerigin gercek kisi olup olmadigi incelemede kalir.
const DATA_FILE = /\.(xlsx|xlsm|xls|ods|csv|tsv|docx|doc|odt)$/i;
const DATA_ALLOWED = /^docs\/33061\/[^/]+\/kayitlar\//;

export function dataFileProblems(paths) {
  return paths.filter((p) => DATA_FILE.test(p) && !DATA_ALLOWED.test(p))
    .map((p) => `${p}: veri dosyası yalnızca docs/33061/<süreç>/kayitlar/ altında bulunabilir`);
}

// ------------------------------------------------------------------ 12. sertifika komutu dagitim kancasi (#386)
//
// "certbot certonly" mevcut sertifikanin yenileme yapilandirmasini YALNIZCA komut satirindaki
// seceneklerle yeniden yazar. Runbook §7.2'deki komutta --deploy-hook yoktu: 01.12.2026
// yenilemesinde yapilandirmadaki renew_hook dustu, sertifika alindi ama /opt/dsg-hrms/tls'e
// kopyalanmadi; nginx eski sertifikayi (bitis 16.12.2026) sunmaya devam etti. Kural: belge ve
// betiklerdeki her "certbot certonly" komutu "--deploy-hook" icerir. Komut satir devamiyla
// (\) birden cok satira bolunebilir; devam eden satirlar birlestirilerek okunur.
// Secenek alan komut; duzyazidaki "`certbot certonly` ... yazar" gibi anmalar komut degildir.
const CERTBOT_COMMAND = /\bcertbot\s+certonly\s+-/;

export function certbotHookProblems(files) {
  const errors = [];
  for (const { path, text } of files) {
    const joined = text.replace(/\\\n/g, ' ');
    for (const line of joined.split('\n')) {
      if (CERTBOT_COMMAND.test(line) && !/--deploy-hook\s+\S/.test(line)) {
        errors.push(`${path}: "certbot certonly" komutunda --deploy-hook yok; yenilenen sertifika nginx'e kopyalanmaz (#386)`);
      }
    }
  }
  return errors;
}

// ------------------------------------------------------------------ 13. belgenin ilk satiri baslik (#485)
//
// #427'de SYG-PERS'e betikle yapilan bir duzenleme, dort tablo satirina eklenecek "080"i
// "undefined" onekiyle dosyanin ilk satirina yazdi. Belge 23 gun boyunca bozuk kaldi; izlenebilirlik
// denetimi tablolari okudugu icin fark etmedi ve T1 modul sonu denetiminde bulundu (Ek B, #485).
// Kural: docs/ altindaki her .md dosyasi "# " ile baslar (UTF-8 BOM olmadan).
export function headingProblems(files) {
  return files.filter(({ text }) => !text.startsWith('# '))
    .map(({ path, text }) => `${path}: ilk satır başlık değil ("${text.split('\n')[0].slice(0, 40)}"); betikle yapılan bir düzenleme metni dosyanın başına yazmış olabilir (#485)`);
}

// ------------------------------------------------------------------ 14. durum raporu iletimi (#487)
//
// Durum raporu 2 (13.10) ve 3 (12.11) Ust Yonetim'e iletilmedi; rapor 3'un istedigi kararlari
// Bilgi Islem verdi (KR-139). Iletim yalnizca belge kuraliydi (MAN.2 YAKLASIM §2.5) ve satir
// bos kaldigi halde rapor 4 yazilabildi (T1 modul sonu denetimi A-01). Kural: raporlar/ altindaki
// YYYY-AA-GG-durum-raporu.md dosyalarinin en yenisi disindakilerde "**Iletim kaydi:**" satiri
// GG.AA.YYYY tarihiyle baslar; en yenisinde satir bulunur (cevap beklenirken "—" olabilir).
const REPORT_DIR = 'docs/33061/MAN.2-proje-degerlendirme-ve-kontrol/raporlar/';
const REPORT_NAME = /^\d{4}-\d{2}-\d{2}-durum-raporu\.md$/;
const TRANSMISSION_LINE = /^\*\*İletim kaydı:\*\*(.*)$/m;

export function statusReports(files) {
  return files.filter(({ path }) => path.startsWith(REPORT_DIR) && REPORT_NAME.test(path.slice(REPORT_DIR.length)))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export function transmissionProblems(files) {
  const reports = statusReports(files);
  const errors = [];
  reports.forEach(({ path, text }, i) => {
    const line = TRANSMISSION_LINE.exec(text);
    if (!line) {
      errors.push(`${path}: "**İletim kaydı:**" satırı yok (MAN.2 YAKLAŞIM §2.5)`);
      return;
    }
    if (i < reports.length - 1 && !/^\s*\d{2}\.\d{2}\.\d{4}\b/.test(line[1])) {
      errors.push(`${path}: sonraki rapor yazıldı ama iletim tarihi yok; satır "GG.AA.YYYY — kim, kime" ile başlar (#487)`);
    }
  });
  return errors;
}

// 14b. Durum raporunda K1–K6 betikten (#496, B-03): T1'de K1–K6 dort hafta olculmedi; olcum
// denetimde elle yapildi. 12.12.2026'dan sonraki durum raporu, ölçüt tablosunun yöntemi olarak
// qa-metrics.mjs cagrisini anar (MAN.2 YAKLASIM §2.5, MAN.8 YAKLASIM §2.5).
const METRICS_SINCE = '2026-12-12';
export function metricsProblems(files) {
  return statusReports(files)
    .filter(({ path }) => path.slice(REPORT_DIR.length, REPORT_DIR.length + 10) > METRICS_SINCE)
    .filter(({ text }) => !/qa-metrics\.mjs --since \d{4}-\d{2}-\d{2}/.test(text))
    .map(({ path }) => `${path}: K1–K6 tablosunda yöntem satırı yok; "node .github/scripts/qa-metrics.mjs --since <tarih> --until <tarih>" çıktısı kullanılır (#496)`);
}

// 14c. Uretim gecisinde yinelenecek kontroller (#496, C-10): SYG-PERS-065 karsilastirmasinin
// uretim gecisinde yinelenmesi yalnizca dogrulama ve kabul raporundaydi; gecis plani (TEC.10
// YAKLASIM §8) anmiyordu. Kural: TEC.9 ve TEC.11 raporlarinda "uretim(e) gecis(in)de yinelen..."
// diyen satirin andigi her SYG, TEC.10 YAKLASIM §8'deki liste satirinda gecer.
const REPEAT_REPORTS = /^docs\/33061\/TEC\.(9|11)-[^/]+\/raporlar\/.+\.md$/;
const REPEAT_LINE = /üretim(?:e)? geçiş(?:in)?(?:te|de)\s+yinelen/i;
const REPEAT_ROW = /^\|\s*\*\*Üretim geçişinde yinelenecek kabul kontrolleri\*\*.*$/m;
const TRANSITION_APPROACH = 'docs/33061/TEC.10-gecis/YAKLASIM.md';
export function productionRepeatProblems(files) {
  const approach = files.find((f) => f.path === TRANSITION_APPROACH);
  const row = approach && REPEAT_ROW.exec(approach.text);
  if (!row) return [`${TRANSITION_APPROACH}: §8'de "Üretim geçişinde yinelenecek kabul kontrolleri" satırı yok (#496)`];
  const errors = [];
  for (const { path, text } of files.filter((f) => REPEAT_REPORTS.test(f.path))) {
    for (const line of text.split('\n').filter((l) => REPEAT_LINE.test(l))) {
      for (const id of line.match(/SYG-[A-Z]+-\d{3}/g) || []) {
        if (!row[0].includes(id)) errors.push(`${path}: ${id} üretim geçişinde yinelenecek diyor; TEC.10 YAKLAŞIM §8 listesinde yok (#496)`);
      }
    }
  }
  return [...new Set(errors)];
}

// ------------------------------------------------------------------ 15. entegrasyon raporu kabul edilen surumde (#488)
//
// TEC.8 YAKLASIM §3.5: entegrasyon raporu modulun kabul edilen surumunu (vX.Y.0) kapsar. T3
// raporu rc.2'de (13.10 YB-07), T1 raporu 1.0 6dbe9d5'te kaldi (09.12 C-01); kural iki modulde
// de yalnizca belgedeydi. T1'de ayrica YAKLASIM §2 LOGO satiri SYG-PERS-011'in altinci
// tablosundan habersiz "bes tablo" demeye devam etti.
// Kural: (a) v0.1.0 (teknik iskelet; entegrasyon raporu yok) disindaki her vX.Y.0 etiketi icin
// bir entegrasyon raporunun "**Entegre edilen surum:**" satiri etiketi ve commit'inin kisa
// ozetini (7 karakter) anar; her raporda bu satir vardir. (b) SYG belgelerinde "Sema denetimi"
// ile baslayan gereksinim satirinin andigi her LOGO tablosu YAKLASIM §2'nin LOGO satirinda gecer.
// Etiketler git'ten okunur; CI adimi etiketleri ceker. Hic etiket yoksa denetim duser.
const INTEGRATION_DIR = 'docs/33061/TEC.8-entegrasyon/raporlar/';
const INTEGRATION_APPROACH = 'docs/33061/TEC.8-entegrasyon/YAKLASIM.md';
const INTEGRATED_LINE = /^\*\*Entegre edilen sürüm:\*\*(.*)$/m;
const RELEASE_TAG = /^v\d+\.\d+\.0$/;
const TAG_EXEMPT = new Set(['v0.1.0']);
const LOGO_TABLE = /`(L[GH]?_\d{3}_[A-Z_]+|L_[A-Z]+)`/g;
const SCHEMA_CHECK_ROW = /^\| \*\*SYG-[A-Z]+-\d+\*\* \| Şema denetimi/;

export function integrationReportProblems(tags, files) {
  const reports = files.filter(({ path }) => path.startsWith(INTEGRATION_DIR) && path.endsWith('-entegrasyon-raporu.md'))
    .map(({ path, text }) => ({ path, line: INTEGRATED_LINE.exec(text)?.[1] ?? '' }));
  const errors = reports.filter(({ line }) => !line)
    .map(({ path }) => `${path}: "**Entegre edilen sürüm:**" satırı yok (TEC.8 YAKLAŞIM §3.5)`);
  for (const { tag, commit } of tags) {
    if (TAG_EXEMPT.has(tag)) continue;
    const short = commit.slice(0, 7);
    if (!reports.some(({ line }) => line.includes(`\`${tag}\``) && line.includes(short))) {
      errors.push(`${tag} (${short}): bu etiketi ve commit'ini "Entegre edilen sürüm" satırında anan entegrasyon raporu yok; rapor kabul edilen sürüme bağlanır (TEC.8 YAKLAŞIM §3.5, sürüm kontrol listesi B1; #488)`);
    }
  }
  return errors;
}

export function logoTableProblems(sygFiles, approachText) {
  const row = approachText.split('\n').find((l) => l.startsWith('| **LOGO**')) ?? '';
  const errors = row ? [] : [`${INTEGRATION_APPROACH}: §2'de LOGO satırı bulunamadı`];
  for (const { path, text } of sygFiles) {
    for (const line of text.split('\n').filter((l) => SCHEMA_CHECK_ROW.test(l))) {
      for (const m of line.matchAll(LOGO_TABLE)) {
        if (!row.includes(`\`${m[1]}\``)) errors.push(`${path}: şema denetimindeki ${m[1]} TEC.8 YAKLAŞIM §2 LOGO satırında yok (#488)`);
      }
    }
  }
  return [...new Set(errors)];
}

function releaseTags() {
  const names = execFileSync('git', ['tag', '-l', 'v*'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').map((t) => t.trim()).filter((t) => RELEASE_TAG.test(t));
  return names.map((tag) => ({
    tag,
    commit: execFileSync('git', ['rev-list', '-n', '1', tag], { cwd: ROOT, encoding: 'utf8' }).trim(),
  }));
}

// ------------------------------------------------------------------ 16. karar ve gecmis tutarliligi (#495)
//
// T1 modul sonu denetimi (09.12.2026, Ek B) dort bulgu: KR-147 ve KR-148 ADR-0021 §2'yi tersine
// cevirdi ama KR-099'a gore siniflandirilmadi (B-10; kural 3c yalnizca "bu kararla revize edildi"
// ifadesini ariyordu, TEC.5-10'un tekrari); KR-146 ile KR-147'nin durumu #433'ten beri yer
// degistirmisti (B-11); ADR dizininde iki "0.19", matriste 2.70'ten once 2.71 (B-12); SYG
// basligindaki "Tasarim" satiri ADR-0023 ve sonrasini anmiyordu (B-08). Dort kural:
//   a. "Degistirildi → KR-x" diyen kararin kimligi KR-x'in satirinda gecer.
//   b. ADR gecmisinde "degisiklik talebi" gecen ya da degistirilmis bir karari (a'daki iki uctan
//      biri) anan satirdaki her KR-1xx siniflandirilmistir: ayni ADR'nin gecmisinde KR'yi ve
//      "KR-099"u birlikte anan bir satir var ya da baska bir ADR'nin "Degistirdigi:" satiri bu
//      ADR'yi, "Karar defteri karsiligi" satiri KR'yi anar.
//   c. Degisiklik gecmisi tablosunda surum artar, tarih azalmaz. Ayni surum yalnizca onay
//      satirinda tekrar edebilir ("onay" gecer; icerik degismez, MAN.1 plan belgeleri boyle).
//   d. SYG basligi: "Kaynak" satirindaki degisiklik talepleri PG §2'deki listeyle ayni;
//      "Tasarim" satiri var ve §2.5'in ADR sutununda anilan her ADR'yi kapsar (araliklar acilir).
const REGISTER_ROW = /^\| (KR-\d{3}) \|/;
const CHANGED_TO = /Değiştirildi\**\s*→\s*`?(KR-\d{3})/g;

function registerRows(register) {
  return new Map(register.split('\n').filter((l) => REGISTER_ROW.test(l)).map((l) => [REGISTER_ROW.exec(l)[1], l]));
}

const statusCell = (line) => line.split('|').at(-2) ?? '';

export function supersessionProblems(register) {
  const rows = registerRows(register);
  const errors = [];
  for (const [id, line] of rows) {
    for (const m of statusCell(line).matchAll(CHANGED_TO)) {
      const target = rows.get(m[1]);
      if (!target) errors.push(`${id}: "Değiştirildi → ${m[1]}" diyor ama ${m[1]} karar defterinde yok`);
      else if (!target.includes(id)) errors.push(`${id}: "Değiştirildi → ${m[1]}" diyor ama ${m[1]}'in metni ${id}'yi anmıyor; durum yanlış kayda yazılmış olabilir (#495, B-11)`);
    }
  }
  return errors;
}

// ------------------------------------------------------------------ 16b. karar RACI A rolunde (#487, Y-02, Y-03)
//
// KR-139'u (uretim altyapisi, butce, R-09'un 6'dan 3'e dusurulup kabulu) Bilgi Islem verdi; RACI
// §3.2'de bu konularin onaylayani (A) Ust Yonetim'dir. Teyit 27 gun sonra geldi (KR-156; T1 modul
// sonu denetimi A-01). Kural yalnizca belgedeydi. KR-161'den itibaren:
//   a. Kaynak hucresi "RACI: <§3.2 karar satiri>; karar veren: <rol>" tasir. Konu matriste yoksa
//      "RACI: —; karar veren: <rol>" yazilir ve denetim yapilmaz.
//   b. Karar veren satirin A rolu degilse durum "Teyit bekliyor" olur ya da kaynak hucresi
//      "teyit: <A rolu> GG.AA.YYYY" tasir.
//   c. "Riskin kabul edilmesi" satirinda A, puana gore belirlenir: puan ≥ 6 ise Ust Yonetim, degilse
//      Bilgi Islem. Kararin kendisi puani dusuruyorsa ("puan 6 → 3") ONCEKI puan esas alinir:
//      yeniden puanlama ile kabul ayni kiside birlesirse Ust Yonetim teyidi gerekir (Y-03).
//   d. "Teyit bekliyor" karar, kendisinden sonra yazilan ilk durum raporunda anilir; rapor A
//      rolune iletilir (Y-01, KR-101). Rapor henuz yazilmadiysa denetim bekler.
export const RACI_FROM = 161;
const ROLES = ['Bilgi İşlem', 'İK', 'Üst Yönetim', 'KVKK Sorumlusu'];
const RACI_TAG = /RACI:\s*([^;|]+?)\s*;\s*karar veren:\s*(Bilgi İşlem|İK|Üst Yönetim|KVKK Sorumlusu)/;

// RACI §3.2: [{ decision, a }]
export function raciDecisions(raciText) {
  const section = raciText.split(/^### 3\.2/m)[1]?.split(/^#{2,3} /m)[0] ?? '';
  const rows = [];
  for (const line of section.split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    if (c.length < 7 || !c[1] || /^Karar$|^-+$|^:?-+:?$/.test(c[1])) continue;
    const decision = c[1].replace(/\*\*/g, '');
    const col = [2, 3, 4].find((i) => /\*\*A\*\*/.test(c[i]));
    const a = col ? ROLES[col - 2] : (c[5].match(/A:\s*(KVKK Sorumlusu|Bilgi İşlem|İK|Üst Yönetim)/) || [])[1];
    if (a) rows.push({ decision, a });
  }
  return rows;
}

// Risk kabulunde puan: "puan 6 → 3" ise 6, "puan 4" ise 4; yoksa null.
export function riskScore(text) {
  const moved = text.match(/puan\s*(\d+)\s*→\s*(\d+)/i);
  if (moved) return Math.max(Number(moved[1]), Number(moved[2]));
  const plain = text.match(/puan[ıi]?\s*(\d+)/i);
  return plain ? Number(plain[1]) : null;
}

// ADR-0011 §6 tablosunda numarali maddeler "(1) …; (2) …" bicimindedir. Bir PR yeni maddesini
// satirin ortasina ve kullanilmis bir numarayla yazinca (12.12.2026: #496'nin (17) ve (18)'i,
// #486'nin (17)'sinden once ve (16)'nin ortasina girdi) satir hem okunmaz hem atiflar yanlis
// maddeyi gosterir. Kural: her satirda madde numaralari 1'den baslar, tekil ve ardisiktir.
export function clauseNumberProblems(adrText) {
  const problems = [];
  for (const line of adrText.split('\n')) {
    const id = line.match(/^\| ([A-Z]\d+) \|/)?.[1];
    if (!id) continue;
    const numbers = [...line.matchAll(/(?:\| |; )\((\d+)\) /g)].map((m) => Number(m[1]));
    if (numbers.length === 0) continue;
    const expected = numbers.map((_, i) => i + 1);
    if (numbers.join(',') !== expected.join(',')) {
      problems.push(`ADR-0011 ${id}: madde numaraları ${numbers.join(', ')}; 1'den ardışık olmalı. Yeni madde satırın sonuna, sıradaki numarayla eklenir`);
    }
  }
  return problems;
}

export function raciProblems(register, raciText, reports) {
  const decisions = raciDecisions(raciText);
  const errors = [];
  const pending = [];
  for (const [id, line] of registerRows(register)) {
    if (Number(id.slice(3)) < RACI_FROM) continue;
    const cells = line.split('|').map((x) => x.trim());
    const [date, text, source, status] = [cells[2], cells.slice(3, 6).join(' '), cells[6] ?? '', cells[7] ?? ''];
    const tag = RACI_TAG.exec(source);
    if (!tag) { errors.push(`${id}: kaynak hücresinde "RACI: <§3.2 karar satırı>; karar veren: <rol>" yok (#487)`); continue; }
    const [, decisionName, decider] = tag;
    if (/^[—-]$/.test(decisionName.trim())) continue;
    const row = decisions.find((d) => d.decision.toLocaleLowerCase('tr') === decisionName.trim().toLocaleLowerCase('tr'));
    if (!row) { errors.push(`${id}: "RACI: ${decisionName}" RACI §3.2'de bir karar satırı değil (#487)`); continue; }
    let a = row.a;
    if (row.decision === 'Riskin kabul edilmesi') {
      const score = riskScore(text);
      if (score === null) { errors.push(`${id}: risk kabulünde puan yazılı değil ("puan N" ya da "puan N → M"; #487, Y-03)`); continue; }
      a = score >= 6 ? 'Üst Yönetim' : 'Bilgi İşlem';
    }
    if (decider === a) continue;
    const confirmed = new RegExp(`teyit:\\s*${a}\\s+\\d{2}\\.\\d{2}\\.\\d{4}`).test(source);
    if (confirmed) continue;
    if (!/Teyit bekliyor/.test(status)) {
      errors.push(`${id}: karar veren ${decider}, RACI §3.2 "${row.decision}" satırının A'sı ${a}; durum "Teyit bekliyor" olur ya da kaynakta "teyit: ${a} GG.AA.YYYY" yazılır (#487)`);
      continue;
    }
    pending.push({ id, date });
  }
  // d. bekleyen teyit, karardan sonraki ilk durum raporunda anilir
  const sorted = [...reports].sort((x, y) => x.date.localeCompare(y.date));
  for (const { id, date } of pending) {
    const next = sorted.find((r) => r.date >= date);
    if (next && !next.text.includes(id)) errors.push(`${next.path}: "Teyit bekliyor" durumundaki ${id} raporda anılmıyor; rapor A rolüne iletilir (#487, KR-101)`);
  }
  return errors;
}

// adrs: [{ id, text }]. Degisiklik talebiyle gelen ya da degistirilmis karari anan gecmis satirlari.
export function classificationProblems(adrs, register) {
  const rows = registerRows(register);
  const changed = new Set();
  for (const [id, line] of rows) {
    for (const m of statusCell(line).matchAll(CHANGED_TO)) { changed.add(id); changed.add(m[1]); }
  }
  const errors = [];
  for (const adr of adrs) {
    const history = adr.text.split('\n').filter((l) => ADR_HISTORY.test(l));
    for (const line of history) {
      const krs = [...new Set(line.match(/KR-\d{3}/g) || [])].filter((kr) => KR_SINCE_099(kr) && rows.has(kr));
      const triggered = /[Dd]eğişiklik talebi/.test(line) || krs.some((kr) => changed.has(kr));
      if (!triggered) continue;
      for (const kr of krs) {
        const inPlace = history.some((l) => l.includes(kr) && l.includes('KR-099'));
        const asNewAdr = adrs.some((a) => a.id !== adr.id
          && headerLine(a.text, 'Değiştirdiği').includes(adr.id)
          && headerLine(a.text, 'Karar defteri karşılığı').includes(kr));
        if (!inPlace && !asNewAdr) {
          errors.push(`${adr.id} ${ADR_HISTORY.exec(line)[2]}: ${kr} değişiklik talebiyle ya da değiştirilmiş bir kararla geldi ama KR-099 sınıflandırması yok — ${adr.id} geçmişinde "${kr}" ve "KR-099" geçen gerekçeli satır ya da yeni ADR ("Değiştirdiği: ${adr.id}") (#495, B-10)`);
        }
      }
    }
  }
  return [...new Set(errors)];
}

function compareVersions(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** "Degisiklik Gecmisi" bolumundeki satirlar: { date, version, text } (historyDates ile ayni kapsam). */
export function historyRows(text) {
  const lines = text.split('\n');
  let start = -1;
  let level = 0;
  lines.forEach((line, i) => {
    const m = /^(#{1,6})\s+.*(değişiklik|revizyon)\s+geçmişi/i.exec(line);
    if (m) { start = i; level = m[1].length; }
  });
  if (start < 0) return [];
  const rows = [];
  for (let i = start + 1; i < lines.length; i++) {
    const h = /^(#{1,6})\s/.exec(lines[i]);
    if (h && h[1].length <= level) break;
    const m = /^\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*\**v?(\d+(?:\.\d+)*)/.exec(lines[i]);
    if (m) rows.push({ date: m[1], version: m[2], text: lines[i] });
  }
  return rows;
}

export function historyOrderProblems(path, text) {
  const rows = historyRows(text);
  const errors = [];
  for (let i = 1; i < rows.length; i++) {
    const prev = rows[i - 1];
    const row = rows[i];
    const order = compareVersions(row.version, prev.version);
    if (order < 0 || (order === 0 && !/onay/i.test(row.text))) {
      errors.push(`${path}: geçmişte ${prev.version} satırından sonra ${row.version} geliyor; sürüm tekil ve artan olmalı (#495, B-12)`);
    }
    if (row.date < prev.date) {
      errors.push(`${path}: geçmişte ${row.version} satırının tarihi (${row.date}) önceki satırınkinden (${prev.date}) eski (#495, B-12)`);
    }
  }
  return errors;
}

// "ADR-0019…ADR-0022" -> 0019, 0020, 0021, 0022; tekil "ADR-0024" -> 0024
function adrIdsInLine(line) {
  const out = new Set();
  for (const m of line.matchAll(/ADR-(\d{4})(?:\s*[…–-]\s*ADR-(\d{4}))?/g)) {
    const last = Number(m[2] ?? m[1]);
    for (let i = Number(m[1]); i <= last; i++) out.add(String(i).padStart(4, '0'));
  }
  return out;
}

function changeRequestsInSummary(stakeholderDoc) {
  const row = stakeholderDoc.split('\n').find((l) => l.startsWith('| Onaydan sonraki değişiklik talebi |'));
  const head = (row?.split('|')[2] ?? '').match(/^\s*\d+\s*\(([^)]*)\)/);
  return new Set([...(head?.[1] ?? '').matchAll(/#(\d+)/g)].map((m) => m[1]));
}

export function sygHeaderProblems(module, systemDoc, stakeholderDoc) {
  const errors = [];
  const name = `SYG-${module}`;
  const inSource = new Set([...headerLine(systemDoc, 'Kaynak').matchAll(/#(\d+)/g)].map((m) => m[1]));
  const inSummary = changeRequestsInSummary(stakeholderDoc);
  const missing = [...inSummary].filter((n) => !inSource.has(n));
  const extra = [...inSource].filter((n) => !inSummary.has(n));
  if (missing.length) errors.push(`${name}: başlıktaki "Kaynak" satırında PG §2'deki talep yok: ${missing.map((n) => '#' + n).join(', ')} (#495, B-08)`);
  if (extra.length) errors.push(`${name}: başlıktaki "Kaynak" satırındaki talep PG §2'de yok: ${extra.map((n) => '#' + n).join(', ')} (#495, B-08)`);
  const design = headerLine(systemDoc, 'Tasarım');
  if (!design) return [...errors, `${name}: başlıkta "Tasarım" satırı yok (#495, B-08)`];
  const covered = adrIdsInLine(design);
  const used = new Set();
  for (const line of subsection(systemDoc, '### 2.5', '\n## ').split('\n').filter((l) => l.startsWith(`| ${name}-`))) {
    for (const m of statusCell(line).matchAll(/\b(\d{4})\b/g)) used.add(m[1]);
  }
  if (!used.size) return [...errors, `${name}: §2.5'in ADR sütunu okunamadı — tablo biçimi değişmiş olabilir`];
  const uncovered = [...used].filter((id) => !covered.has(id)).sort();
  if (uncovered.length) errors.push(`${name}: §2.5'te anılan ${uncovered.map((id) => 'ADR-' + id).join(', ')} başlıktaki "Tasarım" satırında yok (#495, B-08)`);
  return errors;
}

// ------------------------------------------------------------------ 17. kabul kaniti (#486)
//
// T1 modul sonu denetimi (09.12.2026) kabul kanitinda uc eksik buldu: adaydan (v0.3.0-rc.1)
// sonra main'e gelen iki uygulama duzeltmesi (#470, #474) kabul raporunda ve karar defterinde
// yoktu (C-02, B-14); kabul kaniti olan performans raporu taslak numarasinda (0.5) kaldi (C-08);
// Word formdaki T-10 basligi plandaki guncel anlami tasimiyordu (B-04). Uc kural:
//   a. "Kabul edilen surum: vX.Y.0-rc.N ... -> vX.Y.0" diyen her kabul raporu, rc etiketinden
//      raporun tarihine kadar main'e gelen ve uygulama kaynagini (src/, testler haric) degistiren
//      her fix/feat/perf commit'ini konu satirindaki issue ya da PR numarasiyla anar.
//   b. Kabul plani ve raporunda adiyla anilan tarihli raporlar (docs/33061/*/raporlar/) 1.x.
//   c. Kabul formu kaydindaki teyit maddesi basliklari ("T-xx — <baslik>") plandaki "Konu"
//      sutunuyla ayni. Yalnizca FORM_TITLE_SINCE'ten sonraki formlar: T3 ve T1 formlari bu
//      kuraldan once dolduruldu, metinleri imzalanacak nushanin kaydidir; T1'deki fark kayitta notludur.
const ACCEPTANCE_DIR = 'docs/33061/TEC.11-gecerleme/';
const ACCEPTED_LINE = /^\*\*Kabul edilen sürüm:\*\*\s*`(v\d+\.\d+\.0-rc\.\d+)`.*?→\s*`(v\d+\.\d+\.0)`/m;
const REPORT_DATE = /\*\*Tarih:\*\*\s*(\d{4}-\d{2}-\d{2})/;
const PRODUCT_CHANGE = /^(fix|feat|perf)(\([^)]*\))?!?:/;
const FORM_TITLE_SINCE = '2026-12-11';

export function acceptanceReports(files) {
  return files
    .filter(({ path }) => path.startsWith(`${ACCEPTANCE_DIR}raporlar/`) && path.endsWith('-kabul-raporu.md'))
    .map(({ path, text }) => {
      const m = ACCEPTED_LINE.exec(text);
      return {
        path,
        text,
        candidate: m?.[1],
        release: m?.[2],
        date: REPORT_DATE.exec(text)?.[1],
        module: /-(t\d+)-kabul-raporu\.md$/.exec(path)?.[1].toUpperCase(),
      };
    });
}

// commits: [{ sha, subject }] — adaydan rapor tarihine kadar src/'yi degistirenler.
export function postCandidateProblems(report, commits) {
  const errors = [];
  for (const { sha, subject } of commits.filter((c) => PRODUCT_CHANGE.test(c.subject))) {
    const refs = [...subject.matchAll(/#(\d+)/g)].map((m) => m[1]);
    if (!refs.some((n) => new RegExp(`#${n}\\b`).test(report.text))) {
      errors.push(`${report.path}: ${report.candidate} adayından sonra main'e gelen "${subject}" (${sha.slice(0, 7)}) raporda anılmıyor; kabul edilen sürümde yok, karar ve İK bilgisi gerekir (sürüm kontrol listesi B1, #486)`);
    }
  }
  return errors;
}

function lastVersion(text) {
  const rows = text.split('\n').filter((l) => /^\| \d{4}-\d{2}-\d{2} \| \**v?\d+(\.\d+)* /.test(l));
  return /^\| \d{4}-\d{2}-\d{2} \| \**v?(\d+(?:\.\d+)*)/.exec(rows.at(-1) ?? '')?.[1] ?? null;
}

// planText ve report: modulun kabul plani ve raporu; files: tum belgeler.
export function evidenceVersionProblems(report, planText, files) {
  const errors = [];
  const names = new Set([...`${planText}\n${report.text}`.matchAll(/\b(\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md)\b/g)].map((m) => m[1]));
  for (const name of names) {
    const doc = files.find(({ path }) => /^docs\/33061\/[^/]+\/raporlar\//.test(path) && path.endsWith(`/${name}`));
    if (!doc) continue;
    const version = lastVersion(doc.text);
    if (version && Number(version.split('.')[0]) < 1) {
      errors.push(`${doc.path}: ${report.module} kabul kanıtı olarak anılıyor ama sürümü ${version}; kabul kanıtı olan rapor 1.x olur (sürüm kontrol listesi B1, #486)`);
    }
  }
  return errors;
}

export function formTitleProblems(formPath, formText, planText) {
  const date = /(\d{4}-\d{2}-\d{2})-t\d+-kabul-formu\.md$/.exec(formPath)?.[1];
  if (!date || date < FORM_TITLE_SINCE) return [];
  const topics = new Map(planText.split('\n')
    .map((l) => /^\| (T-\d{2}) \| ([^|]+?) \|/.exec(l)).filter(Boolean).map((m) => [m[1], m[2].trim()]));
  const errors = [];
  for (const m of formText.matchAll(/^\| (T-\d{2}) — ([^|]+?) \|/gm)) {
    const topic = topics.get(m[1]);
    if (!topic) errors.push(`${formPath}: ${m[1]} kabul planında yok`);
    else if (m[2].trim() !== topic) errors.push(`${formPath}: ${m[1]} başlığı "${m[2].trim()}", planda "${topic}"; form başlıkları plandan aynen alınır (TEC.11 YAKLAŞIM §2 adım 5, #486)`);
  }
  return errors;
}

function commitsSince(candidate, date) {
  const out = execFileSync('git', [
    'log', '--format=%H%x09%s', `${candidate}..HEAD`, `--until=${date}T23:59:59+03:00`, '--', 'src',
    ':(exclude)src/backend/tests', ':(exclude,glob)**/__tests__/**', ':(exclude,glob)**/*.test.ts',
    ':(exclude,glob)**/*.test.tsx', ':(exclude)src/frontend/dsg-hrms-web/src/test', ':(exclude)src/frontend/dsg-hrms-web/e2e',
  ], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\n').filter(Boolean).map((l) => {
    const [sha, subject] = l.split('\t');
    return { sha, subject };
  });
}

// ------------------------------------------------------------------ calistir

function markdownFiles() {
  const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', 'docs'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\0').filter((p) => p.endsWith('.md') && !EXCLUDED.test(p) && existsSync(join(ROOT, p)));
}

// Satir sonlari LF'ye cevrilir; Windows kopyasinda CRLF ifadeleri bozmasin.
const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

let failures = 0;
const fail = (message) => { console.error(`✗ ${message}`); failures++; };

// --- 1. tarih kurali
const docs = markdownFiles().map((path) => ({ path, text: read(join(ROOT, path)) }));
const results = docs.map((d) => ({ ...d, ...checkDates(d.path, d.text) }));
const checked = results.filter((r) => r.checked);

// Once denetimin kendisi: kapsam bos olmamali ve eskitilmis bir baslik yakalanmali.
const probe = checked[0];
const staleProbe = probe && checkDates(probe.path, probe.text.replace(/^(\*\*Son güncelleme:\*\*\s*)\d{4}-\d{2}-\d{2}/m, '$11900-01-01'));
if (checked.length < MIN_DATED_DOCS) {
  fail(`tarih kuralı: yalnızca ${checked.length} belge denetlenebildi (en az ${MIN_DATED_DOCS} bekleniyor) — başlık veya geçmiş ifadesi bozulmuş olabilir`);
} else if (!staleProbe?.error) {
  fail(`tarih kuralı kendi sınamasını geçemedi — ${probe.path} başlığı 1900-01-01 yapıldığında yakalanmadı`);
} else {
  const stale = checked.filter((r) => r.error);
  if (stale.length) {
    fail(`tarih kuralı: ${stale.length} belgede "Son güncelleme" değişiklik geçmişinin gerisinde`);
    for (const r of stale) console.error(`    ${r.error}`);
  } else {
    console.log(`✓ Son güncelleme: ${checked.length} belgede başlık tarihi değişiklik geçmişinin son satırıyla tutarlı`);
  }
}

// --- 2. SYG bolum 1 sayimlari
const systemDir = join(ROOT, SYSTEM_DIR);
const modules = existsSync(systemDir)
  ? readdirSync(systemDir).map((f) => /^SYG-([A-Z]+)\.md$/.exec(f)?.[1]).filter(Boolean)
  : [];
if (!modules.length) console.log('Sistem gereksinimi belgesi yok; §1 sayımı denetlenmedi.');

for (const module of modules) {
  const systemDoc = read(join(systemDir, `SYG-${module}.md`));
  const stakeholderPath = join(ROOT, STAKEHOLDER_DIR, `PG-${module}.md`);
  const stakeholderDoc = existsSync(stakeholderPath) ? read(stakeholderPath) : '';

  // Once denetimin kendisi: bolum 4'ten ilk gereksinim silinirse toplam sayi farki yakalanmali.
  const broken = systemDoc.replace(new RegExp(`^\\| \\*\\*SYG-${module}-\\d{3}\\*\\* \\|.*\\n`, 'm'), '');
  const probeErrors = broken === systemDoc ? [] : checkSummary(module, broken, stakeholderDoc);
  if (!probeErrors.some((e) => e.includes('"Sistem gereksinimi"'))) {
    fail(`SYG-${module}: §1 denetimi kendi sınamasını geçemedi — silinen satır yakalanmadı`);
    continue;
  }

  const errors = checkSummary(module, systemDoc, stakeholderDoc);
  if (errors.length) {
    fail(`SYG-${module}: ${errors.length} sorun`);
    for (const e of errors) console.error(`    ${e}`);
  } else {
    console.log(`✓ SYG-${module}: §1 özet sayımları §4 ve §5 ile tutarlı`);
  }
}

// --- 3. ADR'ler ve kararlar (#389)
const ADR_DIR = 'docs/adr';
const adrFiles = existsSync(join(ROOT, ADR_DIR))
  ? readdirSync(join(ROOT, ADR_DIR)).filter((f) => /^ADR-\d{4}-.*\.md$/.test(f))
  : [];
if (!adrFiles.length) {
  fail('ADR kuralı: docs/adr altında ADR bulunamadı — yol veya ad kalıbı bozulmuş olabilir');
} else {
  const adrs = adrFiles.map((file) => ({ id: file.slice(0, 8), file, text: read(join(ROOT, ADR_DIR, file)) }));
  const readme = read(join(ROOT, ADR_DIR, 'README.md'));
  const register = read(join(ROOT, 'docs/karar-kayit-defteri.md'));

  // Once denetimin kendisi: dort kuralin her biri bozulmus bir ornegi yakalamali.
  const first = adrs.find((a) => headerLine(a.text, 'İlgili gereksinimler').includes('PG-')) ?? adrs[0];
  const firstPg = [...pgIds(headerLine(first.text, 'İlgili gereksinimler'))][0] ?? 'PG-XXXX-01';
  const fakeKr = (text) => `| KR-999 | 2099-01-01 | sınama | ${text} | - | - | - |`;
  const probes = [
    ['dizin', checkAdrs(readme.replace(`](${first.file})`, '](yok.md)'), adrs, register)],
    ['başlık', checkAdrs(readme, adrs.map((a) => (a === first
      ? { ...a, text: a.text + '\n| 2099-01-01 | 9.9 | sınama (`KR-998`) | - |' } : a)), register)],
    ['sınıflandırma', checkAdrs(readme, adrs, `${register}\n${fakeKr(`${first.id} §1 bu kararla revize edildi`)}`)],
    ['PG bağı', checkAdrs(readme, adrs, `${register}\n${fakeKr(`${firstPg} bu kararla revize edildi`)}`)],
  ];
  // Sayi degil ileti karsilastirilir: ornek ADR'de zaten bir bulgu varsa bozma onun yerine
  // yenisini koyar ve sayi degismez.
  const baseline = new Set(checkAdrs(readme, adrs, register));
  const blind = probes.filter(([, errs]) => !errs.some((e) => !baseline.has(e))).map(([name]) => name);
  if (blind.length) {
    fail(`ADR kuralı kendi sınamasını geçemedi — bozulan örnek yakalanmadı: ${blind.join(', ')}`);
  } else {
    const errors = checkAdrs(readme, adrs, register);
    if (errors.length) {
      fail(`ADR kuralı: ${errors.length} sorun (docs/adr/README.md kural 2-3, KR-099)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ ADR: ${adrs.length} ADR dizinle, başlık karar listeleriyle ve karar defteriyle tutarlı`);
    }
  }
}

// --- 4. SYG tahsisi koda bagli (#389)
{
  const listed = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0').filter(Boolean);
  const index = { files: new Set(listed), dirs: new Set(), names: new Set() };
  for (const f of listed) {
    index.names.add(f.split('/').pop());
    const parts = f.split('/');
    for (let i = 1; i < parts.length; i++) index.dirs.add(parts.slice(0, i).join('/'));
  }
  for (const module of modules) {
    const systemDoc = read(join(systemDir, `SYG-${module}.md`));
    if (!systemDoc.includes('### 2.5')) continue;
    // Once denetimin kendisi: §2.5'ten ilk satir silinince ve bir yol bozulunca yakalamali.
    const firstRow = systemDoc.match(new RegExp(`^\\| SYG-${module}-\\d{3} \\|.*\\n`, 'm'));
    const firstPath = firstRow?.[0].match(/`([^`\s]*\/[^`\s]*)`/);
    const dropped = firstRow ? checkAllocation(module, systemDoc.replace(firstRow[0], ''), index) : [];
    const brokenPath = firstPath ? checkAllocation(module, systemDoc.replace(firstRow[0], firstRow[0].replace(firstPath[1], firstPath[1] + 'Yok')), index) : [];
    if (!dropped.some((e) => e.includes('§2.5\'te yok')) || !brokenPath.some((e) => e.includes('depoda yok'))) {
      fail(`SYG-${module}: tahsis denetimi kendi sınamasını geçemedi — silinen satır veya bozulan yol yakalanmadı`);
      continue;
    }
    const errors = checkAllocation(module, systemDoc, index);
    if (errors.length) {
      fail(`SYG-${module}: tahsis ${errors.length} sorun (§2.2, §2.5; TEC.5 YAKLASIM §2.5)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ SYG-${module}: §2.5 her gereksinimi kapsıyor; §2.2 ve §2.5'teki yollar depoda var`);
    }
  }
}

// --- 5. PG §2 degisiklik talebi sayimi (#392)
{
  const pgDir = join(ROOT, STAKEHOLDER_DIR);
  const pgFiles = existsSync(pgDir) ? readdirSync(pgDir).filter((f) => /^PG-[A-Z]+\.md$/.test(f)) : [];
  for (const file of pgFiles) {
    const text = read(join(pgDir, file));
    if (!text.includes('| Onaydan sonraki değişiklik talebi |')) continue;
    // Once denetimin kendisi: §2 satirindan bir talep silinirse yakalanmali.
    const probe = text.replace(/(\| Onaydan sonraki değişiklik talebi \|[^\n]*?)#(\d+)/, '$1');
    const lastHistory = text.split('\n').filter((l) => /^\| \d{4}-\d{2}-\d{2} \|/.test(l)).at(-1) ?? '';
    const withExtra = text.replace(lastHistory, `${lastHistory}\n| 2099-01-01 | 9.9 | Değişiklik talebi #99999 (sınama) | - |`);
    if (!checkChangeRequestSummary(file, probe).length || !checkChangeRequestSummary(file, withExtra).length) {
      fail(`${file}: §2 değişiklik talebi denetimi kendi sınamasını geçemedi`);
      continue;
    }
    const errors = checkChangeRequestSummary(file, text);
    if (errors.length) {
      fail(`${file}: §2 özeti ${errors.length} sorun`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ ${file}: §2 değişiklik talebi sayısı geçmişle tutarlı`);
    }
  }
}

// --- 6. Kalite kapilari listesi (#413)
{
  const adrPath = join(ROOT, GATE_ADR);
  const wfDir = join(ROOT, WORKFLOW_DIR);
  const workflows = existsSync(wfDir)
    ? readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f)).map((name) => ({ name, text: read(join(wfDir, name)) }))
    : [];
  if (!existsSync(adrPath) || workflows.length === 0) {
    fail(`Kalite kapıları: ${GATE_ADR} veya ${WORKFLOW_DIR} bulunamadı`);
  } else {
    const adrText = read(adrPath);
    // Once denetimin kendisi: listeye girmemis betik ve farkli esik yakalanmali.
    const probeScript = checkGateList(adrText, [...workflows, { name: 'sinama.yml', text: 'run: node .github/scripts/olmayan-kapi.mjs' }]);
    const probeLevel = checkGateList(adrText, [{ name: 'sinama.yml', text: 'run: npm audit --audit-level=critical' }]);
    const probeGate = checkGateList(adrText, [{ name: 'sinama.yml', text: 'run: node ../../../.github/scripts/npm-audit-gate.mjs --audit-level=critical' }]);
    // Zamanlama: listede olmayan cron ve is akislarindan silinmis cron yakalanmali (#500).
    const probeCronNew = checkGateList(adrText, [...workflows, { name: 'sinama.yml', text: "    - cron: '1 2 3 4 5'" }]);
    const probeCronGone = checkGateList(adrText, workflows.map((w) => ({ ...w, text: w.text.replace(/cron: '[^']+'/g, '') })));
    if (!probeScript.some((e) => e.includes('olmayan-kapi.mjs')) || !probeScript.some((e) => e.includes('sinama.yml'))
        || !probeLevel.some((e) => e.includes('--audit-level=critical'))
        || !probeGate.some((e) => e.includes('--audit-level=critical'))
        || !probeCronNew.some((e) => e.includes("cron: '1 2 3 4 5'"))
        || !probeCronGone.some((e) => e.includes('hiçbir iş akışında yok'))) {
      fail('Kalite kapıları denetimi kendi sınamasını geçemedi');
    } else {
      const errors = checkGateList(adrText, workflows);
      if (errors.length) {
        fail(`${GATE_ADR} §6 kapı listesi iş akışlarıyla tutarsız (${errors.length}); yeni kapı aynı PR'da listeye yazılır`);
        for (const e of errors) console.error(`    ${e}`);
      } else {
        console.log(`✓ ADR-0011 §6: ${workflows.length} iş akışı, çağırdıkları betikler, npm eşiği ve zamanlamalar listede`);
      }
    }
  }
}

// --- 7. compose restart yasagi (#423)
{
  const scripts = existsSync(join(ROOT, 'docker'))
    ? readdirSync(join(ROOT, 'docker')).filter((f) => f.endsWith('.sh')).map((f) => ({ path: `docker/${f}`, text: read(join(ROOT, 'docker', f)) }))
    : [];
  const files = [...docs, ...scripts];
  // Once denetimin kendisi: runbook'taki eski satir yakalanmali.
  const probe = checkComposeRestart([{ path: 'sinama.md', text: '| Yeniden başlat | `docker compose -f compose.uat.yml --env-file /opt/x/.env.uat restart` |' }]);
  if (probe.length !== 1) {
    fail('compose restart denetimi kendi sınamasını geçemedi');
  } else {
    const errors = checkComposeRestart(files);
    if (errors.length) {
      fail(`compose restart: ${errors.length} dosya (#423)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ compose restart: ${files.length} belge ve betikte yok; ortam değişikliği "up -d" ile uygulanır`);
    }
  }
}

// --- 8. sunucu yollari kuruluma bagli (#446)
{
  const deployPath = join(ROOT, 'docker/deploy-uat.sh');
  const archived = existsSync(deployPath) ? archivedPaths(read(deployPath)) : [];
  const allMarkdown = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '*.md'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0').filter((p) => p && !EXCLUDED.test(p) && existsSync(join(ROOT, p)))
    .map((path) => ({ path, text: read(join(ROOT, path)) }));
  // Once denetimin kendisi: 18.11.2026'da dusen blok, tools/ aktarilmazken yakalanmali; yazilan
  // dosyalar (secrets, yedek-*) ve aktarilan dizinler gecmeli.
  const block = { path: 'sinama.md', text: '```bash\ncd /opt/dsg-hrms\nbash tools/load-test/up.sh\n```' };
  const fine = { path: 'sinama.md', text: '`/opt/dsg-hrms/secrets/.env.uat`, `/opt/dsg-hrms/yedek-x.sql.gz`, `/opt/dsg-hrms/docker`' };
  const without = archivedPaths('git archive --format=tar.gz "$COMMIT" src docker \\');
  if (!archived.includes('docker')
      || checkServerPaths([block], without).length !== 1
      || checkServerPaths([{ path: 'sinama.md', text: '/opt/dsg-hrms/olmayan' }], without).length !== 1
      || checkServerPaths([fine], without).length !== 0
      || checkServerPaths([block], [...without, 'tools/load-test']).length !== 0) {
    fail('Sunucu yolları denetimi kendi sınamasını geçemedi (deploy-uat.sh git archive satırı okunamamış olabilir)');
  } else {
    const errors = checkServerPaths(allMarkdown, archived);
    if (errors.length) {
      fail(`Sunucu yolları: ${errors.length} sorun (#446)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Sunucu yolları: ${allMarkdown.length} belgedeki ${SERVER_DIR} yolları kurulumla aktarılıyor (${archived.join(' ')})`);
    }
  }
}

// --- 8b. runbook "Yer" tablolarindaki sunucu yollari kayitli (#490, A-05)
{
  const docPath = join(ROOT, LOCATION_DOC);
  const regPaths = LOCATION_REGISTERS.map((p) => join(ROOT, p));
  if (!existsSync(docPath) || !regPaths.every(existsSync)) {
    fail(`Yer tabloları: ${LOCATION_DOC} veya kayıt belgeleri bulunamadı`);
  } else {
    // Once denetimin kendisi: kayitsiz dosya ve uygulama dizini altindaki adsiz dosya yakalanmali;
    // kendisi ya da (uygulama dizini disindaki) ust dizini kayitli yol gecmeli.
    const table = (p) => `| Dosya | Yer |\n|---|---|\n| x | \`${p}\` |\n`;
    const reg = '`/etc/letsencrypt/` ve `/opt/dsg-hrms/` ve `/opt/dsg-hrms/VERSION`';
    const probe = (p) => checkLocationTables('sinama.md', table(p), reg).length;
    if (probe('/etc/letsencrypt/renewal/a.conf') !== 0 || probe('/opt/dsg-hrms/VERSION') !== 0
        || probe('/usr/local/sbin/x.sh') !== 1 || probe('/opt/dsg-hrms/yeni.log') !== 1
        || locationTablePaths(read(docPath)).length === 0) {
      fail('Yer tabloları denetimi kendi sınamasını geçemedi');
    } else {
      const errors = checkLocationTables(LOCATION_DOC, read(docPath), regPaths.map(read).join('\n'));
      if (errors.length) {
        fail(`Yer tabloları: ${errors.length} sunucu yolu kayıtsız; öğe listesine (KÖ) veya bilgi defterine (BK) yazın (#490)`);
        for (const e of errors) console.error(`    ${e}`);
      } else {
        console.log(`✓ Yer tabloları: runbook'taki ${locationTablePaths(read(docPath)).length} sunucu yolu öğe listesinde veya bilgi defterinde`);
      }
    }
  }
}

// --- 9. kural denetim envanteri (#72)
{
  const contribPath = join(ROOT, 'CONTRIBUTING.md');
  const invPath = join(ROOT, RULE_INVENTORY);
  const adrPath = join(ROOT, GATE_ADR);
  if (!existsSync(contribPath) || !existsSync(invPath) || !existsSync(adrPath)) {
    fail(`Kural envanteri: CONTRIBUTING.md, ${RULE_INVENTORY} veya ${GATE_ADR} bulunamadı`);
  } else {
    const contributing = read(contribPath);
    const inventory = read(invPath);
    const adrText = read(adrPath);
    // Once denetimin kendisi: yeni bolum, olmayan kapi ve tekrar eden numara yakalanmali.
    const newSection = checkRuleInventory(`${contributing}\n## 99. Sinama\n`, inventory, adrText);
    const badGate = checkRuleInventory(contributing, `${inventory}\n| K-98 | x | §0 | CI | A999 | — |\n`, adrText);
    const dup = checkRuleInventory(contributing, `${inventory}\n| K-01 | x | §0 | Yok | — | — |\n`, adrText);
    if (!newSection.some((e) => e.includes('§99')) || !badGate.some((e) => e.includes('A999'))
        || !dup.some((e) => e.includes('K-01 iki kez'))) {
      fail('Kural envanteri denetimi kendi sınamasını geçemedi');
    } else {
      const errors = checkRuleInventory(contributing, inventory, adrText);
      const sections = [...contributing.matchAll(/^#{2,3} (\d+(?:\.\d+)?)\.? /gm)].length;
      if (errors.length) {
        fail(`Kural envanteri: ${errors.length} sorun (#72); CONTRIBUTING değişince envanter aynı PR'da güncellenir`);
        for (const e of errors) console.error(`    ${e}`);
      } else {
        console.log(`✓ Kural envanteri: CONTRIBUTING'in ${sections} bölümü envanterde; anılan kapılar ADR-0011 §6'da`);
      }
    }
  }
}

// --- 10. yasayan belge basligi (#465)
{
  const living = [...docs, { path: 'CONTRIBUTING.md', text: read(join(ROOT, 'CONTRIBUTING.md')) }];
  const subject = living.find((d) => d.path === 'CONTRIBUTING.md');
  // Once denetimin kendisi: basligi ve gecmisi silinen belge yakalanmali; muaf yol gecmeli.
  const noHeader = livingDocProblems(subject.path, subject.text.replace(/^\*\*Son güncelleme:\*\*.*$/m, ''));
  const noHistory = livingDocProblems(subject.path, subject.text.replace(/^## Değişiklik Geçmişi[\s\S]*$/m, ''));
  const exempt = livingDocProblems('docs/33061/TEC.9-dogrulama/raporlar/x.md', '# x');
  if (noHeader.length !== 1 || noHistory.length !== 1 || exempt.length !== 0) {
    fail('Yaşayan belge denetimi kendi sınamasını geçemedi');
  } else {
    const errors = living.flatMap((d) => livingDocProblems(d.path, d.text));
    const count = living.filter((d) => !LIVING_EXEMPT.test(d.path)).length;
    if (errors.length) {
      fail(`Yaşayan belge: ${errors.length} belgede başlık veya geçmiş eksik (CONTRIBUTING §8; #465)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Yaşayan belge: ${count} belgede "Son güncelleme" ve değişiklik geçmişi var`);
    }
  }
}

// --- 11. veri dosyalari (#465)
{
  const all = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0').filter(Boolean);
  // Once denetimin kendisi: kod klasorundeki tablo yakalanmali, imzali form gecmeli.
  const probe = dataFileProblems(['src/backend/ornek.xlsx', 'docs/ornek.CSV', 'docs/33061/MAN.1-proje-planlama/kayitlar/form.docx']);
  if (probe.length !== 2 || all.length < 100) {
    fail('Veri dosyası denetimi kendi sınamasını geçemedi');
  } else {
    const errors = dataFileProblems(all);
    const allowed = all.filter((p) => DATA_FILE.test(p)).length - errors.length;
    if (errors.length) {
      fail(`Veri dosyası: ${errors.length} dosya izinli klasör dışında (CONTRIBUTING §8, §11; #465)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Veri dosyası: ${all.length} dosya tarandı; ${allowed} veri dosyası, hepsi imzalı kayıt klasöründe`);
    }
  }
}

// --- 12. sertifika komutu dagitim kancasi (#386)
{
  const scripts = existsSync(join(ROOT, 'docker'))
    ? readdirSync(join(ROOT, 'docker')).filter((f) => f.endsWith('.sh')).map((f) => ({ path: `docker/${f}`, text: read(join(ROOT, 'docker', f)) }))
    : [];
  const files = [...docs, ...scripts];
  const commands = files.filter(({ text }) => CERTBOT_COMMAND.test(text.replace(/\\\n/g, ' '))).length;
  // Once denetimin kendisi: 01.12.2026'daki komut yakalanmali; satir devamli dogru komut ve
  // duzyazidaki anma gecmeli.
  const prose = certbotHookProblems([{ path: 'sinama.md', text: '`certbot certonly` yapılandırmayı yeniden yazar.' }]);
  const old = certbotHookProblems([{ path: 'sinama.md', text: 'certbot certonly --manual --manual-auth-hook /opt/acme/hook.sh --domain x' }]);
  const split = certbotHookProblems([{ path: 'sinama.md', text: 'certbot certonly --manual \\\n  --deploy-hook /usr/local/sbin/x.sh \\\n  --domain x' }]);
  if (old.length !== 1 || split.length !== 0 || prose.length !== 0 || commands === 0) {
    fail('Sertifika komutu denetimi kendi sınamasını geçemedi (runbook §7.2 komutu bulunamamış olabilir)');
  } else {
    const errors = certbotHookProblems(files);
    if (errors.length) {
      fail(`Sertifika komutu: ${errors.length} sorun (#386)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Sertifika komutu: ${commands} belgedeki "certbot certonly" komutunda --deploy-hook var`);
    }
  }
}

// --- 13. belgenin ilk satiri baslik (#485)
{
  // Once denetimin kendisi: #427'deki bozuk ilk satir yakalanmali, normal belge gecmeli.
  const bad = headingProblems([{ path: 'sinama.md', text: 'undefined067, 069, 080 |# SYG-PERS\n' }]);
  const good = headingProblems([{ path: 'sinama.md', text: '# Başlık\n\nmetin\n' }]);
  if (bad.length !== 1 || good.length !== 0 || docs.length < 40) {
    fail('Başlık denetimi kendi sınamasını geçemedi');
  } else {
    const errors = headingProblems(docs);
    if (errors.length) {
      fail(`İlk satır: ${errors.length} belge başlıkla başlamıyor (#485)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ İlk satır: ${docs.length} belgenin hepsi başlıkla başlıyor`);
    }
  }
}

// --- 14. durum raporu iletimi (#487)
{
  // Once denetimin kendisi: bos iletimli onceki rapor ve satiri olmayan rapor yakalanmali;
  // en yeni raporun bos satiri ve tarihli onceki rapor gecmeli.
  const p = (name) => `${REPORT_DIR}${name}-durum-raporu.md`;
  const sample = (prev) => [
    { path: p('2026-10-06'), text: '# R1\n\n**İletim kaydı:** 09.10.2026 — onay seti\n' },
    { path: p('2026-11-12'), text: `# R3\n\n**İletim kaydı:** ${prev}\n` },
    { path: p('2026-12-09'), text: '# R4\n\n**İletim kaydı:** —\n' },
  ];
  const bad = transmissionProblems(sample('—'));
  const late = transmissionProblems(sample('Kararlar 13.11.2026\'da verildi'));
  const good = transmissionProblems(sample('09.12.2026 — Doğuş Uçanok, Üst Yönetim'));
  const missing = transmissionProblems([{ path: p('2026-10-06'), text: '# R1\n' }, ...sample('09.12.2026').slice(1)]);
  const reports = statusReports(docs);
  if (bad.length !== 1 || late.length !== 1 || good.length !== 0 || missing.length !== 1 || reports.length < 4) {
    fail('İletim denetimi kendi sınamasını geçemedi');
  } else {
    const errors = transmissionProblems(docs);
    if (errors.length) {
      fail(`Durum raporu iletimi: ${errors.length} sorun (#487)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Durum raporu iletimi: ${reports.length} raporun öncekilerinde iletim tarihi var`);
    }
  }
  // 14b: once denetimin kendisi; eski rapor muaf, yeni rapor yontem satiri olmadan duser.
  const newReport = (text) => [{ path: p('2026-12-31'), text }];
  const selfOk = metricsProblems(newReport('# R5\n')).length === 1 &&
    metricsProblems(newReport('Yöntem: `node .github/scripts/qa-metrics.mjs --since 2026-12-09 --until 2026-12-31`')).length === 0 &&
    metricsProblems([{ path: p('2026-12-09'), text: '# R4\n' }]).length === 0;
  if (!selfOk) {
    fail('Ölçüt yöntemi denetimi kendi sınamasını geçemedi');
  } else {
    const errors = metricsProblems(docs);
    if (errors.length) {
      fail(`Durum raporu ölçütleri: ${errors.length} sorun (#496)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Durum raporu ölçütleri: ${METRICS_SINCE} sonrası raporlar K1–K6'yı qa-metrics.mjs ile veriyor`);
    }
  }
}

// --- 14c. uretim gecisinde yinelenecek kontroller (#496, C-10)
{
  const approach = (ids) => ({ path: TRANSITION_APPROACH, text: `| **Üretim geçişinde yinelenecek kabul kontrolleri** | ${ids} |\n` });
  const report = { path: 'docs/33061/TEC.11-gecerleme/raporlar/2026-12-08-t1-kabul-raporu.md', text: '| SYG-PERS-065 üretimde | Karşılaştırma üretime geçişte yinelenir |\n' };
  const selfOk = productionRepeatProblems([approach('—'), report]).length === 1 &&
    productionRepeatProblems([approach('SYG-PERS-065 karşılaştırması'), report]).length === 0 &&
    productionRepeatProblems([report]).length === 1;
  if (!selfOk) {
    fail('Üretim geçişi listesi denetimi kendi sınamasını geçemedi');
  } else {
    const errors = productionRepeatProblems(docs);
    if (errors.length) {
      fail(`Üretim geçişinde yinelenecek kontroller: ${errors.length} sorun (#496)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log('✓ Üretim geçişi: raporlarda yinelenecek denen kontroller TEC.10 §8 listesinde');
    }
  }
}

// --- 15. entegrasyon raporu kabul edilen surumde (#488)
{
  // Once denetimin kendisi: adayda kalan rapor (T3 1.1, T1 1.0 gibi) ve bayat LOGO satiri
  // yakalanmali; etiketi ve commit'ini anan rapor ile tam satir gecmeli.
  const tag = [{ tag: 'v9.9.0', commit: 'abcdef1234567890' }, { tag: 'v0.1.0', commit: '0000000' }];
  const report = (line) => [{ path: `${INTEGRATION_DIR}2099-01-01-x-entegrasyon-raporu.md`, text: `# R\n\n**Entegre edilen sürüm:** ${line}\n` }];
  const stale = integrationReportProblems(tag, report('`v9.9.0-rc.1` (commit `1234567`)'));
  const good = integrationReportProblems(tag, report('`v9.9.0` = `v9.9.0-rc.2` (commit `abcdef1`)'));
  const noLine = integrationReportProblems([], [{ path: `${INTEGRATION_DIR}2099-01-01-x-entegrasyon-raporu.md`, text: '# R\n' }]);
  const syg = [{ path: 'SYG-X.md', text: '| **SYG-X-011** | Şema denetimi iki tabloyu kapsar: `LH_001_FAMILY`, `LH_001_ASSIGN` | x |\n' }];
  const staleRow = logoTableProblems(syg, '| **LOGO** (MSSQL) | `LH_001_FAMILY` |\n');
  const fullRow = logoTableProblems(syg, '| **LOGO** (MSSQL) | `LH_001_FAMILY`, `LH_001_ASSIGN` |\n');
  const tags = releaseTags();
  if (stale.length !== 1 || good.length !== 0 || noLine.length !== 1 || staleRow.length !== 1 || fullRow.length !== 0) {
    fail('Entegrasyon raporu denetimi kendi sınamasını geçemedi');
  } else if (tags.filter(({ tag: t }) => !TAG_EXEMPT.has(t)).length === 0) {
    fail('Entegrasyon raporu: sürüm etiketi (vX.Y.0) bulunamadı; CI adımı etiketleri çekmeli (#488)');
  } else {
    const approachPath = join(ROOT, INTEGRATION_APPROACH);
    const sygDocs = docs.filter(({ path }) => /\/gereksinimler\/SYG-[A-Z]+\.md$/.test(path));
    const errors = [
      ...integrationReportProblems(tags, docs),
      ...(existsSync(approachPath) ? logoTableProblems(sygDocs, read(approachPath)) : [`${INTEGRATION_APPROACH} bulunamadı`]),
    ];
    if (errors.length) {
      fail(`Entegrasyon raporu: ${errors.length} sorun (#488)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Entegrasyon raporu: ${tags.filter(({ tag: t }) => !TAG_EXEMPT.has(t)).length} sürüm etiketi (v0.1.0 hariç) raporlarda; ${sygDocs.length} SYG'nin şema denetimi tabloları TEC.8'de`);
    }
  }
}

// --- 16. karar ve gecmis tutarliligi (#495)
{
  const register = read(join(ROOT, 'docs/karar-kayit-defteri.md'));
  const adrDir = join(ROOT, 'docs/adr');
  const adrs = readdirSync(adrDir).filter((f) => /^ADR-\d{4}-.*\.md$/.test(f))
    .map((file) => ({ id: file.slice(0, 8), text: read(join(adrDir, file)) }));
  const stakeholder = (module) => {
    const p = join(ROOT, STAKEHOLDER_DIR, `PG-${module}.md`);
    return existsSync(p) ? read(p) : '';
  };

  // Once denetimin kendisi: dort kuralin her biri bozulmus bir ornegi yakalamali, dogrusunu
  // gecirmeli. Bozma gercek belgelere uygulanir; ornek ADR'de zaten bulgu varsa ileti karsilastirilir.
  const kr = (id, text, status) => `| ${id} | 2099-01-01 | sınama | ${text} | - | - | ${status} |`;
  const swapped = supersessionProblems(`${kr('KR-998', 'a', 'Değiştirildi → `KR-999`')}\n${kr('KR-999', 'b', 'Yürürlükte')}`);
  const linked = supersessionProblems(`${kr('KR-998', 'a', 'Değiştirildi → `KR-999`')}\n${kr('KR-999', '`KR-998`\'i değiştirir', 'Yürürlükte')}`);
  const probeAdr = adrs[0];
  const withRow = (row) => adrs.map((a) => (a === probeAdr ? { ...a, text: `${a.text}\n${row}` } : a));
  const fakeRegister = `${register}\n${kr('KR-998', 'sınama', 'Yürürlükte')}`;
  const baseline = new Set(classificationProblems(adrs, register));
  const unclassified = classificationProblems(withRow('| 2099-01-01 | 99.0 | §1 (`KR-998`, değişiklik talebi #1) | - |'), fakeRegister)
    .filter((e) => !baseline.has(e));
  const classified = classificationProblems(withRow('| 2099-01-01 | 99.0 | §1 (`KR-998`, değişiklik talebi #1); `KR-099` (1) | - |'), fakeRegister)
    .filter((e) => !baseline.has(e));
  const table = (rows) => `# B\n\n## Değişiklik Geçmişi\n\n| Tarih | Sürüm | Değişiklik | Yapan |\n|---|---|---|---|\n${rows}\n`;
  const unordered = historyOrderProblems('b.md', table('| 2026-01-02 | 0.2 | x | - |\n| 2026-01-01 | 0.1 | y | - |'));
  const duplicate = historyOrderProblems('b.md', table('| 2026-01-01 | 0.1 | x | - |\n| 2026-01-02 | 0.1 | y | - |'));
  const approval = historyOrderProblems('b.md', table('| 2026-01-01 | 0.1 | x | - |\n| 2026-01-02 | 0.1 | Üst Yönetim onayı işlendi | - |'));
  const sygPath = join(ROOT, SYSTEM_DIR, 'SYG-PERS.md');
  const syg = existsSync(sygPath) ? read(sygPath) : '';
  const designGap = sygHeaderProblems('PERS', syg.replace(/^(\*\*Tasarım:\*\*.*?)ADR-0024/m, '$1ADR-9999'), stakeholder('PERS'));
  const sourceGap = sygHeaderProblems('PERS', syg.replace(/^(\*\*Kaynak:\*\*.*?), #432/m, '$1'), stakeholder('PERS'));
  const selfTest = swapped.length === 1 && linked.length === 0 && unclassified.length === 1 && classified.length === 0
    && unordered.length === 2 && duplicate.length === 1 && approval.length === 0
    && designGap.some((e) => e.includes('ADR-0024')) && sourceGap.some((e) => e.includes('#432'));
  if (!selfTest) {
    fail('Karar ve geçmiş denetimi kendi sınamasını geçemedi (#495)');
  } else {
    const dated = docs.filter((d) => historyRows(d.text).length);
    const errors = [
      ...supersessionProblems(register),
      ...classificationProblems(adrs, register),
      ...dated.flatMap((d) => historyOrderProblems(d.path, d.text)),
      ...modules.flatMap((m) => sygHeaderProblems(m, read(join(ROOT, SYSTEM_DIR, `SYG-${m}.md`)), stakeholder(m))),
    ];
    if (errors.length) {
      fail(`Karar ve geçmiş: ${errors.length} sorun (#495)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Karar ve geçmiş: "Değiştirildi" bağları ve KR-099 sınıflandırması tutarlı; ${dated.length} belgenin geçmişi sıralı; ${modules.length} SYG başlığı PG §2 ve §2.5 ile aynı`);
    }
  }
}

// --- 16b. karar RACI A rolunde (#487, Y-02, Y-03)
{
  const raci = read(join(ROOT, 'docs/33061/MAN.1-proje-planlama/roller-ve-sorumluluklar.md'));
  const register = read(join(ROOT, 'docs/karar-kayit-defteri.md'));
  // Once denetimin kendisi. Gercek: KR-139 (2) R-09'u 6'dan 3'e dusurup Bilgi Islem olarak kabul etti.
  const kr = (id, text, source, status) => `| ${id} | 2099-01-01 | sınama | ${text} | - | ${source} | ${status} |`;
  const r = (row) => raciProblems(row, raci, []);
  const cases = [
    ['etiketsiz yeni karar duser', r(kr('KR-998', 'x', 'Doğuş Uçanok', 'Yürürlükte')).length, 1],
    ['A rolu karar verince gecer', r(kr('KR-998', 'x', 'RACI: Modül kapsamı; karar veren: İK', 'Yürürlükte')).length, 0],
    ['NEGATIF (gercek: KR-139 (2)): puani 6 → 3 dusuren kabul Bilgi Islem verirse duser',
      r(kr('KR-998', 'R-09 etki 2 → 1, puan 6 → 3; Bilgi İşlem kabul etti', 'RACI: Riskin kabul edilmesi; karar veren: Bilgi İşlem', 'Yürürlükte')).length, 1],
    ['ayni karar Teyit bekliyor ile gecer',
      r(kr('KR-998', 'puan 6 → 3', 'RACI: Riskin kabul edilmesi; karar veren: Bilgi İşlem', 'Teyit bekliyor')).length, 0],
    ['teyit tarihi yazilinca gecer',
      r(kr('KR-998', 'puan 6 → 3', 'RACI: Riskin kabul edilmesi; karar veren: Bilgi İşlem; teyit: Üst Yönetim 10.12.2026', 'Yürürlükte')).length, 0],
    ['puani 6 altinda kalan kabul Bilgi Islem verir', r(kr('KR-998', 'puan 4', 'RACI: Riskin kabul edilmesi; karar veren: Bilgi İşlem', 'Yürürlükte')).length, 0],
    ['matriste olmayan konu denetlenmez', r(kr('KR-998', 'x', 'RACI: —; karar veren: Bilgi İşlem', 'Yürürlükte')).length, 0],
    ['bilinmeyen RACI satiri duser', r(kr('KR-998', 'x', 'RACI: Yok böyle; karar veren: İK', 'Yürürlükte')).length, 1],
    ['bekleyen teyit sonraki raporda anilmazsa duser',
      raciProblems(kr('KR-998', 'x', 'RACI: Kaynak tahsisi; karar veren: Bilgi İşlem', 'Teyit bekliyor'), raci,
        [{ path: 'r.md', date: '2099-01-02', text: 'yok' }]).length, 1],
    ['eski karar (KR-160 ve oncesi) denetlenmez', r(kr('KR-139', 'puan 6 → 3', 'Bilgi İşlem', 'Yürürlükte')).length, 0],
    ['RACI §3.2 okunur (11 satir, saklama A: KVKK Sorumlusu)',
      [raciDecisions(raci).length, raciDecisions(raci).find((d) => d.decision === 'Saklama süreleri')?.a], [11, 'KVKK Sorumlusu']],
  ];
  const wrong = cases.filter(([, got, want]) => JSON.stringify(got) !== JSON.stringify(want));
  if (wrong.length) {
    fail(`RACI A denetimi kendi sınamasını geçemedi: ${wrong.map(([n]) => n).join('; ')}`);
  } else {
    const reports = statusReports(docs).map(({ path, text }) => ({ path, text, date: path.slice(REPORT_DIR.length, REPORT_DIR.length + 10) }));
    const errors = raciProblems(register, raci, reports);
    if (errors.length) {
      fail(`Karar ve RACI: ${errors.length} sorun (#487)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Karar ve RACI: KR-${RACI_FROM} ve sonrası RACI §3.2'nin A rolünde ya da teyit bekliyor (${cases.length} örnek sınandı)`);
    }
  }
}

// --- 16c. ADR-0011 madde numaralari ardisik (#487)
{
  const row = (body) => `| A99 | sınama | ${body} | x |`;
  const cases = [
    ['ardisik numaralar gecer', clauseNumberProblems(row('(1) a; (2) b; (3) c')).length, 0],
    ['NEGATIF (gercek: 12.12.2026 A21): yinelenen numara duser', clauseNumberProblems(row('(1) a; (2) b; (17) c; (18) d; (17) e')).length, 1],
    ['atlanan numara duser', clauseNumberProblems(row('(1) a; (3) b')).length, 1],
    ['madde icindeki atif sayilmaz', clauseNumberProblems(row('(1) a (#389); (2) `KR-099` (1) uyarinca')).length, 0],
    ['numarasiz satir denetlenmez', clauseNumberProblems(row('düz metin')).length, 0],
  ];
  const wrong = cases.filter(([, got, want]) => got !== want);
  if (wrong.length) {
    fail(`Madde numarası denetimi kendi sınamasını geçemedi: ${wrong.map(([n]) => n).join('; ')}`);
  } else {
    const errors = clauseNumberProblems(read(join(ROOT, 'docs/adr/ADR-0011-test-stratejisi.md')));
    if (errors.length) {
      fail(`ADR-0011 madde numaraları: ${errors.length} sorun`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ ADR-0011 §6 madde numaraları ardışık (${cases.length} örnek sınandı)`);
    }
  }
}

// --- 17. kabul kaniti (#486)
{
  // Once denetimin kendisi: anilmayan aday sonrasi duzeltme, taslak numarali kanit raporu ve
  // plandan sapan form basligi yakalanmali; dogrulari gecmeli.
  const sample = { path: 'r.md', module: 'T9', candidate: 'v9.9.0-rc.1', text: '# R\n\n#470 görünüm seçimi\n' };
  const unlisted = postCandidateProblems(sample, [
    { sha: 'abcdef1', subject: 'fix(web): güvenlik yükseltmesi (#473) (#474)' },
    { sha: 'abcdef2', subject: 'docs(x): y (#1)' },
  ]);
  const listed = postCandidateProblems(sample, [{ sha: 'abcdef1', subject: 'fix(personel): görünüm (#469) (#470)' }]);
  const measured = { path: 'docs/33061/TEC.9-dogrulama/raporlar/2099-01-01-t9-olcum.md', text: '# O\n\n| 2099-01-01 | 0.5 | x | - |\n' };
  const cited = { ...sample, text: 'bkz. 2099-01-01-t9-olcum.md' };
  const draft = evidenceVersionProblems(cited, '', [measured]);
  const final = evidenceVersionProblems(cited, '', [{ ...measured, text: `${measured.text}| 2099-01-02 | 1.0 | y | - |\n` }]);
  const plan = '| T-10 | "Geçen yıl hangi şubedeydi?" | yorum |\n';
  const staleTitle = formTitleProblems('k/2099-01-01-t9-kabul-formu.md', '| T-10 — Geçmiş, devreye alma gününden başlar | Uygun |\n', plan);
  const sameTitle = formTitleProblems('k/2099-01-01-t9-kabul-formu.md', '| T-10 — "Geçen yıl hangi şubedeydi?" | Uygun |\n', plan);
  const reports = acceptanceReports(docs);
  if (unlisted.length !== 1 || listed.length !== 0 || draft.length !== 1 || final.length !== 0 || staleTitle.length !== 1 || sameTitle.length !== 0) {
    fail('Kabul kanıtı denetimi kendi sınamasını geçemedi (#486)');
  } else if (!reports.length || reports.some((r) => !r.candidate || !r.date || !r.module)) {
    fail('Kabul kanıtı: kabul raporu bulunamadı ya da "Kabul edilen sürüm" / "Tarih" satırı okunamadı (#486)');
  } else {
    const errors = [];
    let commitCount = 0;
    let formCount = 0;
    for (const r of reports) {
      const planText = docs.find(({ path }) => path === `${ACCEPTANCE_DIR}${r.module}-kabul-plani.md`)?.text ?? '';
      let commits;
      try {
        commits = commitsSince(r.candidate, r.date);
      } catch {
        errors.push(`${r.path}: ${r.candidate} etiketinden geçmiş okunamadı; CI adımı tam geçmişi ve etiketleri çekmeli (#486)`);
        continue;
      }
      commitCount += commits.filter((c) => PRODUCT_CHANGE.test(c.subject)).length;
      errors.push(...postCandidateProblems(r, commits), ...evidenceVersionProblems(r, planText, docs));
      for (const form of docs.filter(({ path }) => path.startsWith(`${ACCEPTANCE_DIR}kayitlar/`) && path.endsWith(`-${r.module.toLowerCase()}-kabul-formu.md`))) {
        formCount++;
        errors.push(...formTitleProblems(form.path, form.text, planText));
      }
    }
    if (errors.length) {
      fail(`Kabul kanıtı: ${errors.length} sorun (#486)`);
      for (const e of errors) console.error(`    ${e}`);
    } else {
      console.log(`✓ Kabul kanıtı: ${reports.length} kabul raporu adaydan sonraki ${commitCount} uygulama düzeltmesini anıyor; anılan raporlar 1.x; ${formCount} form (başlık kuralı ${FORM_TITLE_SINCE} sonrası formlarda)`);
    }
  }
}

process.exit(failures ? 1 : 0);
