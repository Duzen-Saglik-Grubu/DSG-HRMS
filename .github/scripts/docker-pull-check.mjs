// Konteyner imajini kullanan CI isi, imajlari once yeniden denemeli ceker (#513).
//
// 11.12.2026'da Docker Hub'in kimlik dogrulama servisi 500/504 dondurdu; main'in CI'inda uctan
// uca testler ve konteyner taramasi imaj cekemeden dustu. "docker build", "docker run",
// "docker compose up" ve Testcontainers imaji ilk hatada birakir. #455'teki apt kesintisiyle
// ayni sinif; onlemi orada apt-retry-check.mjs denetliyor.
//
// Kural: is akisindaki her isde, imaj ceken bir komuttan ONCE, ayni isin yorum olmayan bir
// satirinda .github/scripts/docker-pull.sh cagrilir. "dotnet test" Testcontainers ile imaj
// ceker; onun icin cagri --testcontainers secenegini tasir.
//
// Ayni sinif: is akisinda dis adresten (https://) curl ile indirme --retry tasir (gitleaks).
//
// Denetimin kendisi once sinanir. Kullanim: node .github/scripts/docker-pull-check.mjs [kok-dizin]

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.argv[2] ?? '.';

const TRIGGERS = [
  { name: 'docker build/run/pull', pattern: /\bdocker\s+(build|run|pull|create)\b/ },
  { name: 'docker compose up/build/run', pattern: /\bdocker\s+compose\b(?!.*\b(logs|down|ps|config|exec)\b).*\b(up|build|run|pull|create)\b/ },
  { name: 'yigin betigi', pattern: /docker\/e2e\/up\.sh|docker\/deploy-uat\.sh|docker\/rollback-uat\.sh|uat-local-test\.sh|tools\/load-test\/up\.sh/ },
  { name: 'dotnet test (Testcontainers)', pattern: /\bdotnet\s+test\b/, needs: /--testcontainers\b/ },
];
const PULL = /\.github\/scripts\/docker-pull\.sh\b/;

// Is akisini islere boler: "jobs:" altindaki 2 bosluk girintili anahtarlar.
function jobsOf(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  if (start < 0) return [];
  const jobs = [];
  let current = null;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^\S/.test(line)) break;
    const m = line.match(/^  ([A-Za-z0-9_-]+):\s*$/);
    if (m) {
      current = { name: m[1], lines: [] };
      jobs.push(current);
    } else if (current) {
      current.lines.push({ no: i + 1, text: line });
    }
  }
  return jobs;
}

// Cok satirli komutlar ("run: >" ve "\" ile devam) tek komut gibi okunur: ayni adimin satirlari
// birlestirilir. Adim, "- " ile baslayan satirdan sonrakine kadardir.
function stepsOf(job) {
  const steps = [];
  let current = null;
  for (const line of job.lines) {
    if (/^\s*#/.test(line.text)) continue;
    if (/^ {6}-\s/.test(line.text)) {
      current = { no: line.no, text: '' };
      steps.push(current);
    }
    if (current) current.text += ' ' + line.text.replace(/\\\s*$/, '');
  }
  return steps;
}

export function dockerPullProblems(text) {
  const problems = [];
  for (const job of jobsOf(text)) {
    const pulls = [];
    for (const step of stepsOf(job)) {
      const stepPulls = PULL.test(step.text);
      for (const t of TRIGGERS) {
        if (!t.pattern.test(step.text)) continue;
        const ok = pulls.some((p) => !t.needs || t.needs.test(p));
        if (!ok) {
          problems.push(`${job.name} (satir ${step.no}): ${t.name} oncesinde docker-pull.sh${t.needs ? ' --testcontainers' : ''} yok`);
        }
      }
      if (/\bcurl\b[^|;&]*https:\/\//.test(step.text) && !/\bcurl\b[^|;&]*--retry\b/.test(step.text)) {
        problems.push(`${job.name} (satir ${step.no}): dis adresten curl indirmesinde --retry yok`);
      }
      if (stepPulls) pulls.push(step.text);
    }
  }
  return problems;
}

function selfTest() {
  const wf = (steps) => `on: push\njobs:\n  j:\n    runs-on: ubuntu-latest\n    steps:\n${steps}\n`;
  const cases = [
    ['cekme adimi olmadan docker run duser (gercek: #513 trivy)',
      wf('      - name: trivy\n        run: |\n          docker run --rm \\\n            aquasec/trivy:0.74.0 image x'), 1],
    ['once cekilen docker run gecer',
      wf('      - run: bash .github/scripts/docker-pull.sh aquasec/trivy:0.74.0\n      - run: docker run --rm aquasec/trivy:0.74.0'), 0],
    ['cekme sonra gelirse duser',
      wf('      - run: docker build -f D .\n      - run: bash .github/scripts/docker-pull.sh --dockerfile D'), 1],
    ['yigin betigi duser (gercek: #513 e2e)', wf('      - name: Yigini kur\n        run: bash docker/e2e/up.sh'), 1],
    ['dotnet test --testcontainers olmadan duser',
      wf('      - run: bash .github/scripts/docker-pull.sh postgres:17-alpine\n      - run: dotnet test x.slnx'), 1],
    ['dotnet test --testcontainers ile gecer',
      wf('      - run: bash .github/scripts/docker-pull.sh --testcontainers src/backend/tests\n      - run: dotnet test x.slnx'), 0],
    ['compose logs imaj cekmez',
      wf('      - run: docker compose -f docker/compose.e2e.yml logs api'), 0],
    ['curl indirmesi --retry olmadan duser (gitleaks)',
      wf('      - run: |\n          curl -sSfL \\\n            "https://github.com/x/y.tar.gz" -o y.tar.gz'), 1],
    ['curl --retry ile gecer',
      wf('      - run: |\n          curl -sSfL --retry 5 --retry-all-errors \\\n            "https://github.com/x/y.tar.gz" -o y.tar.gz'), 0],
    ['yerel adrese curl sayilmaz', wf('      - run: curl -fsS http://localhost:8090/x'), 0],
    ['yorum satiri sayilmaz',
      wf('      # docker run x\n      - run: echo tamam'), 0],
    ['baska isteki cekme sayilmaz',
      `on: push\njobs:\n  a:\n    steps:\n      - run: bash .github/scripts/docker-pull.sh x\n  b:\n    steps:\n      - run: docker run x\n`, 1],
  ];
  let failed = 0;
  for (const [name, text, expected] of cases) {
    const got = dockerPullProblems(text).length;
    const ok = got === expected;
    if (!ok) failed++;
    console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ` (beklenen ${expected}, gelen ${got})`}`);
  }
  return failed;
}

const failed = selfTest();
if (failed) {
  console.error(`Denetimin oz sinamasi ${failed} ornekte yanlis.`);
  process.exit(1);
}

const dir = join(ROOT, '.github', 'workflows');
const problems = readdirSync(dir)
  .filter((f) => /\.ya?ml$/.test(f))
  .flatMap((f) => dockerPullProblems(readFileSync(join(dir, f), 'utf8')).map((p) => `${f}: ${p}`));

if (problems.length) {
  console.error('✗ Dis kaynakta yeniden deneme eksik (#513):');
  for (const p of problems) console.error('    ' + p);
  console.error('  Cozum: ayni iste once "bash .github/scripts/docker-pull.sh ..." adimi (CONTRIBUTING §1.1, ADR-0011 §6 A43).');
  process.exit(1);
}
console.log('✓ Imaj ceken her adimdan once yeniden denemeli cekme var; dis indirmeler --retry tasiyor');
