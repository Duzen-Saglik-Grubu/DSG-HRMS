// Paket arsivi erisiminde yeniden deneme (#455).
//
// 19.11.2026'da main'in CI'i iki iste dustu: imaj taramasinda API imajinin "apt-get update"
// adimi ve uctan uca testlerde "playwright install --with-deps" (o da apt kullanir). Ikisinde de
// Ubuntu paket arsivine birkac dakika baglanilamadi; kodla ilgisi yoktu, yeniden calistirmada
// gecti. Ayni gun PR #456'nin uctan uca isi de ayni nedenle dustu. apt varsayilan olarak
// yeniden denemez; ilk baglanti hatasinda durur.
//
// Kural: Dockerfile, is akisi ve docker/ betiklerinde apt'yi cagiran her satir yeniden denemeli
// olmalidir:
//   - satirin kendisinde "-o Acquire::Retries=N" vardir; ya da
//   - ayni dosyada DAHA ONCE, yorum olmayan bir satirda Acquire::Retries ayari yazilir
//     (ornek: is akisinda /etc/apt/apt.conf.d/ altina bir dosya).
// "playwright install --with-deps" apt'yi kendisi cagirir; ondan once ayni dosyada ayar gerekir.
// apt 2.3'ten beri denemeler arasinda artan bekleme vardir (en cok 30 sn).
//
// Uzun bir kesintiyi yeniden deneme de asamaz; o zaman is yeniden calistirilir. Kural, birkac
// dakikalik kesintinin main'i kirmiziya cevirmesini onler.
//
// Denetimin kendisi once sinanir. Kullanim: node .github/scripts/apt-retry-check.mjs [kok-dizin]

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.argv[2] ?? '.';
const SKIP = new Set(['node_modules', 'bin', 'obj', '.git', 'dist', 'playwright-report', 'test-results']);

// Secenekler komuttan once gelebilir; "-o" degerini ayri bir sozcuk olarak alir.
const APT_CALL = /\bapt(-get)?\s+((-o\s+\S+|-\S+)\s+)*(update|upgrade|dist-upgrade|install)\b/;
const PLAYWRIGHT_DEPS = /\bplaywright\s+install\b.*--with-deps\b|\bplaywright\s+install-deps\b/;
const RETRIES = /Acquire::Retries/;

export function aptRetryProblems(text) {
  const problems = [];
  let configured = false;
  text.replace(/\r\n/g, '\n').split('\n').forEach((line, i) => {
    if (/^\s*#/.test(line)) return;
    const retriesHere = RETRIES.test(line);
    // Bir satirda birden cok komut olabilir ("update && install"); her apt komutu ayri denetlenir.
    const bare = line.split(/&&|\|\||;/).filter((cmd) => APT_CALL.test(cmd) && !RETRIES.test(cmd));
    if (bare.length && !configured) {
      problems.push(`${i + 1}. satır: apt yeniden denemesiz`);
    } else if (PLAYWRIGHT_DEPS.test(line) && !configured) {
      problems.push(`${i + 1}. satır: playwright --with-deps öncesinde apt yeniden deneme ayarı yok`);
    }
    // Yalnizca ayar dosyasi yazan satir sonrakileri kapsar; tek komuttaki "-o" yalnizca kendisini.
    if (retriesHere && /apt\.conf/.test(line)) configured = true;
  });
  return problems;
}

function selfTest() {
  const good = [
    'RUN apt-get -o Acquire::Retries=10 update \\',
    '    && apt-get -o Acquire::Retries=10 install --no-install-recommends --yes curl',
  ].join('\n');
  const goodWorkflow = [
    "        run: echo 'Acquire::Retries \"10\";' | sudo tee /etc/apt/apt.conf.d/80-retries",
    '        run: npx playwright install --with-deps chromium',
    '        run: sudo apt-get install -y jq',
  ].join('\n');
  const cases = [
    [good, 0],
    [goodWorkflow, 0],
    // yeniden denemesiz update
    ['RUN apt-get update && apt-get -o Acquire::Retries=10 install -y curl', 1],
    // ayar yalnizca yorumda
    ['# Acquire::Retries apt.conf\nRUN apt-get update', 1],
    // ayar playwright'tan sonra
    ['run: npx playwright install --with-deps chromium\nrun: echo Acquire::Retries | sudo tee /etc/apt/apt.conf.d/x', 1],
    // tek komuttaki -o sonraki satiri kapsamaz
    ['RUN apt-get -o Acquire::Retries=10 update\nRUN apt-get install -y curl', 1],
    // apt (apt-get degil) de sayilir
    ['run: sudo apt install -y jq', 1],
  ];
  // Kural yeniden denemeli komutu apt cagrisi olarak tanimalidir; yoksa denetim bos gecer.
  const recognised = APT_CALL.test('apt-get -o Acquire::Retries=10 update')
    && APT_CALL.test('apt-get -y -o Acquire::Retries=10 install curl');
  return recognised && cases.every(([t, n]) => aptRetryProblems(t).length === n);
}

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

const isTarget = (rel) => /(^|\/)Dockerfile[^/]*$/.test(rel)
  || /^\.github\/workflows\/[^/]+\.ya?ml$/.test(rel)
  || /^docker\/.*\.sh$/.test(rel);

if (!selfTest()) {
  console.error('✗ apt yeniden deneme kuralı kendi sınamasını geçemedi');
  process.exit(1);
}

let failures = 0, checked = 0;
for (const path of files(ROOT)) {
  const rel = relative(ROOT, path).replace(/\\/g, '/');
  if (!isTarget(rel)) continue;
  const text = readFileSync(path, 'utf8');
  if (!APT_CALL.test(text) && !PLAYWRIGHT_DEPS.test(text)) continue;
  checked++;
  for (const p of aptRetryProblems(text)) {
    failures++;
    console.error(`✗ ${rel}: ${p} (Acquire::Retries; #455)`);
  }
}
if (!failures) console.log(`✓ apt çağrıları yeniden denemeli (${checked} dosya)`);
process.exit(failures ? 1 : 0);
