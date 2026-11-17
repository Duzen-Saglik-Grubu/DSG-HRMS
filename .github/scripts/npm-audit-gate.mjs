#!/usr/bin/env node
// On yuz bagimlilik guvenligi kapisi (ADR-0011 §6 A5; KR-143, KR-149; #434).
//
// "npm audit --audit-level=moderate" ile ayni kurali uygular: esik ve ustundeki her acik CI'i
// dusurur. Tek fark, .github/npm-audit-exceptions.json dosyasindaki SURELI istisnadir.
//
// Neden? 17.11.2026'da picomatch icin yuksek onemli bir duyuru (GHSA-fc5q-39xc-vjpf) butun
// surumleri kapsayarak yayimlandi; yamali surum yoktu. Paket yalnizca gelistirme araclarinda
// (vite, vitest, eslint) bulunuyordu. npm audit istisna tanimadigi icin main ve butun PR'lar
// yama cikana kadar kirmizi kalacakti (#434).
//
// Istisnanin kurallari (KR-149) - her biri CI'i dusurur:
//   - kritik acige istisna verilmez;
//   - acikli paket uretim bagimliliklarinda (npm ls --omit=dev) bulunuyorsa istisna gecmez;
//   - istisna en cok 31 gun surer (granted -> expires) ve suresi gecince gecmez;
//   - duyurusu artik raporda olmayan istisna kaldirilmalidir (bayat istisna birikmez);
//   - her istisnada karar (KR), issue ve gerekce yazilidir.
//
// Kullanim (on yuz dizininde): node ../../../.github/scripts/npm-audit-gate.mjs --audit-level=moderate

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const LEVELS = ['info', 'low', 'moderate', 'high', 'critical'];
const MAX_DAYS = 31;
const DAY_MS = 24 * 60 * 60 * 1000;
const EXCEPTIONS_FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'npm-audit-exceptions.json');

// Raporu degerlendirir. Yan etkisi yoktur; oz sinama ayni islevi kullanir.
//   audit: "npm audit --json" ciktisi
//   exceptions: istisna listesi
//   productionNodes: uretim agacindaki paket yollari ("node_modules/a/node_modules/b")
//   today: "YYYY-AA-GG"
export function evaluate({ audit, exceptions, productionNodes, today, level }) {
  const threshold = LEVELS.indexOf(level);
  if (threshold < 0) return { errors: [`Bilinmeyen eşik: ${level}`], accepted: [] };
  const errors = [];
  const accepted = [];

  // Raporda yer alan her duyuru (paket + GHSA); "via" icindeki metinler zincirdir, duyuru degil.
  const findings = [];
  for (const vuln of Object.values(audit.vulnerabilities ?? {})) {
    for (const via of vuln.via ?? []) {
      if (typeof via !== 'object' || !via) continue;
      const advisory = (via.url ?? '').split('/').pop() || String(via.source);
      findings.push({ package: vuln.name, advisory, severity: via.severity, title: via.title, nodes: vuln.nodes ?? [] });
    }
  }

  const byKey = new Map(exceptions.map((e) => [`${e.package} ${e.advisory}`, e]));
  const used = new Set();
  for (const f of findings) {
    if (LEVELS.indexOf(f.severity) < threshold) continue;
    const key = `${f.package} ${f.advisory}`;
    const exception = byKey.get(key);
    const label = `${f.package} ${f.advisory} (${f.severity}): ${f.title}`;
    if (!exception) {
      errors.push(`Açık: ${label}`);
      continue;
    }
    used.add(key);
    if (f.severity === 'critical') {
      errors.push(`Kritik açığa istisna verilmez: ${label}`);
      continue;
    }
    const inProduction = f.nodes.filter((n) => productionNodes.has(n));
    if (inProduction.length) {
      errors.push(`İstisna yalnızca geliştirme bağımlılığına verilir; ${f.package} üretimde: ${inProduction.join(', ')}`);
      continue;
    }
    if (today > exception.expires) {
      errors.push(`İstisnanın süresi ${exception.expires} tarihinde doldu: ${label} (${exception.decision}, #${exception.issue})`);
      continue;
    }
    accepted.push(`${label} — istisna ${exception.expires} tarihine kadar (${exception.decision}, #${exception.issue})`);
  }

  for (const e of exceptions) {
    const key = `${e.package} ${e.advisory}`;
    const missing = ['package', 'advisory', 'decision', 'issue', 'granted', 'expires', 'reason'].filter((k) => !e[k]);
    if (missing.length) errors.push(`İstisnada eksik alan (${key}): ${missing.join(', ')}`);
    if (!/^KR-\d{3}$/.test(e.decision ?? '')) errors.push(`İstisnanın kararı KR-nnn biçiminde olmalı (${key})`);
    const days = (Date.parse(e.expires) - Date.parse(e.granted)) / DAY_MS;
    if (!(days >= 0 && days <= MAX_DAYS)) errors.push(`İstisna en çok ${MAX_DAYS} gün sürer (${key}: ${e.granted} → ${e.expires})`);
    if (!used.has(key)) errors.push(`Bayat istisna: ${key} raporda yok; istisnayı kaldırın`);
  }
  return { errors, accepted };
}

// Kapinin kendisi once ornek girdilerle sinanir: yanlis kabul eden bir kapi sessizce gecer.
function selfTest() {
  const advisory = (name, id, severity) => ({
    name, nodes: [`node_modules/${name}`],
    via: [{ source: 1, name, title: 't', severity, url: `https://github.com/advisories/${id}` }],
  });
  const chain = { name: 'vite', nodes: ['node_modules/vite'], via: ['picomatch'] };
  const exception = (over = {}) => ({
    package: 'picomatch', advisory: 'GHSA-x', decision: 'KR-149', issue: 434,
    granted: '2026-11-18', expires: '2026-12-18', reason: 'r', ...over,
  });
  const run = (vulns, exceptions, prod = [], today = '2026-11-20', level = 'moderate') => evaluate({
    audit: { vulnerabilities: Object.fromEntries(vulns.map((v) => [v.name, v])) },
    exceptions, productionNodes: new Set(prod), today, level,
  }).errors;
  const pico = advisory('picomatch', 'GHSA-x', 'high');
  const cases = [
    ['istisnasiz yuksek acik duser', run([pico, chain], []).length === 1],
    ['esik alti acik gecer', run([advisory('a', 'GHSA-l', 'low')], []).length === 0],
    ['gecerli istisna gecer', run([pico, chain], [exception()]).length === 0],
    ['suresi gecmis istisna duser', run([pico], [exception()], [], '2026-12-19').some((e) => e.includes('süresi'))],
    ['uretimdeki paket duser', run([pico], [exception()], ['node_modules/picomatch']).some((e) => e.includes('üretimde'))],
    ['kritik acik istisnayla da duser', run([advisory('picomatch', 'GHSA-x', 'critical')], [exception()]).some((e) => e.includes('Kritik'))],
    ['31 gunu asan istisna duser', run([pico], [exception({ expires: '2027-01-30' })]).some((e) => e.includes('en çok'))],
    ['bayat istisna duser', run([], [exception()]).some((e) => e.includes('Bayat'))],
    ['baska duyuruya istisna gecmez', run([advisory('picomatch', 'GHSA-y', 'high')], [exception()]).some((e) => e.startsWith('Açık'))],
    ['eksik karar duser', run([pico], [exception({ decision: 'karar' })]).some((e) => e.includes('KR-nnn'))],
  ];
  const failed = cases.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    console.error(`HATA: Bağımlılık kapısı kendi sınamasını geçemedi: ${failed.join('; ')}`);
    process.exit(1);
  }
}

function npm(args) {
  // npm audit acik bulunca sifirdan farkli doner; cikis kodu degil, cikti degerlendirilir.
  const r = spawnSync('npm', args, { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
  if (!r.stdout) {
    console.error(`HATA: npm ${args.join(' ')} çıktı vermedi.\n${r.stderr ?? ''}`);
    process.exit(1);
  }
  return r.stdout;
}

function main() {
  const levelArg = process.argv.find((a) => a.startsWith('--audit-level='));
  const level = levelArg ? levelArg.split('=')[1] : 'moderate';
  selfTest();

  const audit = JSON.parse(npm(['audit', '--json']));
  if (audit.error) {
    console.error(`HATA: npm audit çalışamadı: ${JSON.stringify(audit.error)}`);
    process.exit(1);
  }
  const root = process.cwd();
  const productionNodes = new Set(
    npm(['ls', '--omit=dev', '--all', '--parseable']).split(/\r?\n/).filter(Boolean)
      .map((p) => relative(root, p).split(sep).join('/')).filter((p) => p.startsWith('node_modules/')),
  );
  const exceptions = existsSync(EXCEPTIONS_FILE) ? JSON.parse(readFileSync(EXCEPTIONS_FILE, 'utf8')).exceptions ?? [] : [];
  const today = new Date().toISOString().slice(0, 10);

  const { errors, accepted } = evaluate({ audit, exceptions, productionNodes, today, level });
  for (const a of accepted) console.log(`  İstisna: ${a}`);
  if (errors.length) {
    console.error(`HATA: Ön yüz bağımlılık kapısı (${level} ve üstü) — ${errors.length} sorun:`);
    for (const e of errors) console.error(`  ${e}`);
    console.error('İstisna yalnızca yamalı sürüm yokken ve geliştirme bağımlılığında, kararla verilir (KR-149; .github/npm-audit-exceptions.json).');
    process.exit(1);
  }
  console.log(`✓ Ön yüz bağımlılıkları: ${level} ve üstü açık yok${accepted.length ? ` (${accepted.length} süreli istisna)` : ''}`);
}

main();
