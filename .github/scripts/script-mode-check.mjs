#!/usr/bin/env node
// Kabuk betiklerinin calistirma izni (TEC.10, #493).
//
// rollback-uat.sh depoda 100644 kipindeydi; runbook onu "./docker/rollback-uat.sh" diye
// cagirir. Linux'ta "Permission denied" (126) verir. Canli provalar Windows'tan yapildigi icin
// gorunmedi; kurulum betiklerinin CI'daki yerel kip sinamasinda ilk calistirmada bulundu
// (uat-local-test.sh). Ayni durumda uc betik daha vardi; biri (acme-dns-hook.sh) sertifika
// kancasi olarak sunucuya kopyalaniyor.
//
// Kural: depodaki her *.sh dosyasi git'te 100755 kipindedir.
//
// Kullanim (depo kokunde):  node .github/scripts/script-mode-check.mjs

import { execFileSync } from 'node:child_process';

/**
 * @param {string} lsFiles "git ls-files -s" ciktisi
 * @returns {string[]} calistirma izni olmayan betikler
 */
export function nonExecutable(lsFiles) {
  return lsFiles.split('\n').filter(Boolean)
    .map((line) => line.match(/^(\d{6}) \S+ \d+\t(.+)$/))
    .filter((m) => m && m[2].endsWith('.sh') && m[1] !== '100755')
    .map((m) => m[2]);
}

function selfTest() {
  const sample = [
    '100755 aaaa 0\tdocker/deploy-uat.sh',
    '100644 bbbb 0\tdocker/rollback-uat.sh',
    '100644 cccc 0\tdocs/README.md',
    '100644 dddd 0\ttools/load-test/lib.sh',
  ].join('\n');
  const got = nonExecutable(sample);
  const checks = [
    ['100644 betik yakalanir (rollback-uat.sh)', got.includes('docker/rollback-uat.sh')],
    ['100755 betik gecer', !got.includes('docker/deploy-uat.sh')],
    ['betik olmayan dosyaya bakilmaz', !got.includes('docs/README.md')],
    ['iki kusurlu betigin ikisi de yazilir', got.length === 2],
  ];
  let failed = 0;
  for (const [name, ok] of checks) {
    console.log(`${ok ? '✓' : '✗'} ${name}`);
    if (!ok) failed++;
  }
  return failed;
}

const failedSelf = selfTest();
const bad = nonExecutable(execFileSync('git', ['ls-files', '-s', '--', '*.sh'], { encoding: 'utf8' }));
if (bad.length) {
  console.error(`✗ Calistirma izni olmayan betik: ${bad.join(', ')}`);
  console.error('  Duzeltme: git update-index --chmod=+x <dosya>');
}
if (failedSelf || bad.length) process.exit(1);
console.log('✓ Betiklerin hepsi calistirilabilir');
