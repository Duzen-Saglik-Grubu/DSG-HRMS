// Ornek ortam dosyalari ve gecici yiginlar (MAN.5; #391, konfigurasyon denetimi D-07, D-15)
//
// Iki kural: (1) ornek ortam dosyalari compose ile birebir; (2) gecici yiginlar "down -v" ile
// kapatilir (ayrintisi asagida kendi bolumunde). Sonradan eklenen betik kurallari (#430, #441,
// #444, #450) da asagida, her biri kendi bolumunde ve kendi sinamasiyla.
//
// Compose dosyasinin kullandigi her ${DEGISKEN}, eslesen ornek dosyada bir satir olarak
// bulunmalidir; ornekteki her degisken de compose'da kullanilmalidir.
//
// Neden otomatik? T1'de iki zorunlu sir (HRMS_APP_DB_PASSWORD, #244; PERSONAL_DATA_KEY_K1..K3,
// ADR-0020) compose'a eklendi ama .env.uat.example'a eklenmedi. Ornekten kurulan bir UAT
// yigini "HRMS_APP_DB_PASSWORD tanimli olmalidir" ile baslamaz, anahtar yoksa uygulama acilmazdi.
// Eksiklik ancak T1 gelistirme sonu denetiminde (12.11.2026, A-03) goruldu.
//
// Denetimin KENDISI once sinanir: ornekten bir satir silinir ve compose'a olmayan bir degisken
// eklenir; denetim ikisini de yakalamalidir.
//
// Kullanim: node .github/scripts/env-example-check.mjs [kok-dizin]

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.argv[2] ?? '.';
const PAIRS = [
  ['docker/compose.yml', 'docker/.env.example'],
  ['docker/compose.uat.yml', 'docker/.env.uat.example'],
];

const read = (path) => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n');

// Yorum satirlari atlanir: aciklamadaki "${X}" ornegi kullanim sayilmaz.
function composeVariables(text) {
  const body = text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
  return new Set([...body.matchAll(/\$\{([A-Z][A-Z0-9_]*)/g)].map((m) => m[1]));
}

function exampleVariables(text) {
  return new Set([...text.matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map((m) => m[1]));
}

function compare(composeText, exampleText) {
  const used = composeVariables(composeText);
  const listed = exampleVariables(exampleText);
  return {
    missing: [...used].filter((v) => !listed.has(v)).sort(),
    unused: [...listed].filter((v) => !used.has(v)).sort(),
  };
}

let failures = 0;
for (const [composePath, examplePath] of PAIRS) {
  const composeText = read(composePath);
  const exampleText = read(examplePath);

  const first = [...exampleVariables(exampleText)][0];
  const probeMissing = compare(composeText, exampleText.replace(new RegExp(`^${first}=.*$`, 'm'), ''));
  const probeUnused = compare(composeText, `${exampleText}\nSINAMA_KULLANILMAYAN=\n`);
  if (!first || !probeMissing.missing.includes(first) || !probeUnused.unused.includes('SINAMA_KULLANILMAYAN')) {
    console.error(`✗ ${examplePath}: denetim kendi sınamasını geçemedi — silinen veya fazla satır yakalanmadı`);
    failures++;
    continue;
  }

  const { missing, unused } = compare(composeText, exampleText);
  if (missing.length || unused.length) {
    failures++;
    console.error(`✗ ${examplePath} ↔ ${composePath}`);
    if (missing.length) console.error(`    compose kullanıyor, örnekte yok: ${missing.join(', ')}`);
    if (unused.length) console.error(`    örnekte var, compose kullanmıyor: ${unused.join(', ')}`);
  } else {
    console.log(`✓ ${examplePath}: ${exampleVariables(exampleText).size} değişken, ${composePath} ile birebir`);
  }
}

// --- Gecici yiginlar birimleriyle kapatilir (#391, D-15) ---
// PostgreSQL imaji kendi VOLUME'unu tanimlar; "down" -v olmadan anonim birimi birakir. Yerelde
// 66, UAT'de bir sahipsiz birim bu yolla birikti. Kalici yiginlar (compose.yml yerel gelistirme,
// compose.uat.yml) kuralin disindadir: onlarda -v gercek veriyi silerdi.
const PERSISTENT = /compose\.(uat\.)?yml\b/;
function downWithoutVolumes(file, text) {
  return text.split('\n')
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => !/^\s*#/.test(line) && /docker[ -]compose\b.*\bdown\b/.test(line))
    .filter(({ line }) => {
      const composeFile = (line.match(/-f\s+(\S+)/) || [])[1] || '';
      return !PERSISTENT.test(composeFile.split('/').pop()) && !/\s(-v|--volumes)\b/.test(line);
    })
    .map(({ n }) => `${file}:${n}`);
}

{
  const probe = downWithoutVolumes('ornek.sh', 'docker compose -f docker/compose.e2e.yml down --remove-orphans');
  const allowed = downWithoutVolumes('ornek.sh', 'docker compose -f compose.uat.yml down\ndocker compose -f docker/compose.e2e.yml down -v');
  if (probe.length !== 1 || allowed.length !== 0) {
    console.error('✗ Yığın kapatma kuralı kendi sınamasını geçemedi');
    failures++;
  } else {
    const { execFileSync } = await import('node:child_process');
    const files = execFileSync('git', ['ls-files', '-z', 'docker', 'tools', '.github/workflows'], { cwd: ROOT, encoding: 'utf8' })
      .split('\0').filter((f) => /\.(sh|ya?ml|ps1)$/.test(f));
    const found = files.flatMap((f) => downWithoutVolumes(f, read(f)));
    if (found.length) {
      failures++;
      console.error(`✗ Geçici yığın "-v" olmadan kapatılıyor (anonim birim kalır): ${found.join(', ')}`);
    } else {
      console.log(`✓ Geçici yığın kapatmaları birimleri de siliyor (${files.length} dosya tarandı)`);
    }
  }
}

// --- Betikler saglik ucunu bekler (#430) ---
// Yigin baslatildiktan sonra API birkac saniye dinlemez; web (nginx) bu arada 502 doner. Tek
// denemelik "/health/" istegi 16.11.2026 UAT kurulumunu calisan bir sistemde durdurdu; dagitim
// kaydi yazilmadi. Kural: betiklerdeki her "/health/" istegi bir yeniden deneme dongusunun
// icindedir (onceki 4 satirda for/until/while, arada done yok) ya da curl --retry kullanir.
// Yaniti beklenmeyen istek (orn. API'nin disariya KAPALI oldugu denetimi) hemen ustteki 3 satirda
// "# tek-deneme: <gerekce>" ile isaretlenir.
//
// #441: kural yalnizca HTTP "/health/" istegine bakiyordu. Docker'in saglik durumunu okuyan A6
// kontrolu ("docker ps ... (healthy)") tek denemede kaldi; Docker ilk yoklamaya kadar
// "health: starting" gosterir ve 18.11.2026 kurulumu calisan sistemde durdu. Saglik DURUMUNU okuyan
// her satir kapsanir: HTTP "/health/" istegi ve docker ps/inspect ile saglik okumasi.
// "docker compose up --wait" Docker'in kendi beklemesidir, kural disidir.
const HEALTH_READ = /\bcurl\b.*\/health\/|\bdocker\s+(ps|inspect)\b.*(\(healthy\)|\.State\.Health\b)/;
function unretriedHealthCalls(file, text) {
  const lines = text.split('\n');
  const found = [];
  lines.forEach((line, i) => {
    if (/^\s*#/.test(line) || !HEALTH_READ.test(line) || /--retry\b/.test(line)) return;
    const before = lines.slice(Math.max(0, i - 4), i);
    const loopIdx = before.findLastIndex((l) => /^\s*(for|until|while)\b/.test(l));
    const inLoop = loopIdx >= 0 && !before.slice(loopIdx + 1).some((l) => /^\s*done\b/.test(l));
    const marked = lines.slice(Math.max(0, i - 3), i).some((l) => /^\s*#\s*tek-deneme:\s*\S/.test(l));
    if (!inLoop && !marked) found.push(`${file}:${i + 1}`);
  });
  return found;
}

{
  const single = 'health=$(curl -s "$URL/health/ready")';
  const loop = 'for i in $(seq 1 5); do\n  h=$(curl -s "$URL/health/ready")\n  sleep 1\ndone';
  const afterLoop = 'for i in 1; do\n  x=1\ndone\nh=$(curl -s "$URL/health/ready")';
  const marked = '# tek-deneme: kapali olmali\nx=$(curl -s "http://h:5299/health/live")';
  // #441: 18.11.2026'da kurulumu durduran satir ve inspect bicimi.
  const dockerPs = "unhealthy=$(ssh \"$SERVER\" \"docker ps --filter name=x --format '{{.Names}} {{.Status}}' | grep -v '(healthy)' || true\")";
  const dockerInspect = "s=$(docker inspect --format '{{.State.Health.Status}}' api)";
  const dockerPsLoop = `for i in $(seq 1 24); do\n  ${dockerPs}\n  [[ -z "$unhealthy" ]] && break\n  sleep 5\ndone`;
  const probesOk =
    unretriedHealthCalls('ornek.sh', dockerPs).length === 1 &&
    unretriedHealthCalls('ornek.sh', dockerInspect).length === 1 &&
    unretriedHealthCalls('ornek.sh', dockerPsLoop).length === 0 &&
    unretriedHealthCalls('ornek.sh', 'docker compose up -d --wait api').length === 0 &&
    unretriedHealthCalls('ornek.sh', "docker inspect --format '{{.Config.Labels}}' api").length === 0 &&
    unretriedHealthCalls('ornek.sh', single).length === 1 &&
    unretriedHealthCalls('ornek.sh', afterLoop).length === 1 &&
    unretriedHealthCalls('ornek.sh', loop).length === 0 &&
    unretriedHealthCalls('ornek.sh', marked).length === 0 &&
    unretriedHealthCalls('ornek.sh', 'curl --retry 10 "$URL/health/ready"').length === 0;
  if (!probesOk) {
    console.error('✗ Sağlık ucu bekleme kuralı kendi sınamasını geçemedi');
    failures++;
  } else {
    const { execFileSync } = await import('node:child_process');
    const files = execFileSync('git', ['ls-files', '-z', 'docker', 'tools', '.github/scripts'], { cwd: ROOT, encoding: 'utf8' })
      .split('\0').filter((f) => /\.sh$/.test(f));
    const found = files.flatMap((f) => unretriedHealthCalls(f, read(f)));
    if (found.length) {
      failures++;
      console.error(`✗ Sağlık durumu tek denemede okunuyor (API henüz dinlemiyor veya Docker henüz yoklamadı): ${found.join(', ')}`);
    } else {
      console.log(`✓ Betiklerdeki sağlık ucu istekleri ve kapsayıcı sağlık okumaları yeniden deniyor (${files.length} betik tarandı)`);
    }
  }
}

// --- Komut ikamesinde kosul zinciri yok (#444) ---
// "$([[ kosul ]] && echo ...)" kosul yanlisken 1 doner. Bir atamanin ("X=...$(...)") cikis kodu
// son komut ikamesininkidir; set -e betigi orada MESAJSIZ durdurur. rollback-uat.sh kopyasiz her
// geri donuste kayit adiminda boyle durdu (18.11.2026 canli prova, A6.1). Kural: betiklerde ve
// is akislarinda (Actions "bash -e" ile calistirir) bu bicim yok; kosul "if" ile kurulur ya da
// zincir "|| true" ile biter.
const CONDITION_IN_SUBST = /\$\(\s*(\[\[|\[|test)\s[^)]*?\s&&/;
function conditionChainsInSubstitution(file, text) {
  return text.split('\n')
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(({ line }) => !/^\s*#/.test(line) && CONDITION_IN_SUBST.test(line) && !/&&[^)]*\|\|\s*true\b/.test(line))
    .map(({ n }) => `${file}:${n}`);
}

{
  const bad = [
    // 18.11.2026'da betigi durduran satir
    'NOTE="geri dönüş; migration x$([[ -n "$DUMP" ]] && echo "; veritabanı $(basename "$DUMP")\'dan")"',
    'x=$([ -n "$D" ] && echo y)',
    'x=$(test -f a && cat a)',
  ];
  const ok = [
    'if [[ -n "$DUMP" ]]; then NOTE="$NOTE; x"; fi',
    'x=$([[ -n "$D" ]] && echo y || true)',
    '# aciklama: "$([[ ... ]] && ...)" yasak',
    'x=$(git rev-parse HEAD)',
  ];
  const probesOk = bad.every((l) => conditionChainsInSubstitution('ornek.sh', l).length === 1)
    && ok.every((l) => conditionChainsInSubstitution('ornek.sh', l).length === 0);
  if (!probesOk) {
    console.error('✗ Komut ikamesi koşul zinciri kuralı kendi sınamasını geçemedi');
    failures++;
  } else {
    const { execFileSync } = await import('node:child_process');
    const files = execFileSync('git', ['ls-files', '-z', 'docker', 'tools', '.github'], { cwd: ROOT, encoding: 'utf8' })
      .split('\0').filter((f) => /\.(sh|ya?ml)$/.test(f));
    const found = files.flatMap((f) => conditionChainsInSubstitution(f, read(f)));
    if (found.length) {
      failures++;
      console.error(`✗ Komut ikamesinde "[[ … ]] && …" var; koşul yanlışken set -e betiği mesajsız durdurur, "if" kullanın: ${found.join(', ')}`);
    } else {
      console.log(`✓ Komut ikamelerinde koşul zinciri yok (${files.length} betik ve iş akışı tarandı)`);
    }
  }
}

// --- Kurulum betigi diski korur (#450) ---
// deploy-uat.sh her kurulumda sunucuda derler; derleme onbellegi ve surum etiketli imajlar hic
// silinmiyordu. Disk 6 gunde %50'den %72'ye cikti (18.11.2026 konfigurasyon denetimi D-21); iki
// onceki denetimin silme gozlemi (13.10 G-6, 12.11 G-4) betige girmemisti. Kural, betikte:
//   (1) bos alan esigi (MIN_FREE_GB ve df) kaynak aktarimindan (git archive) ONCE denetlenir;
//   (2) saklama kurali disindaki imajlar silinir (docker rmi) ve onbellek sinirlanir
//       (docker builder prune --reserved-space);
//   (3) disk dolulugu A6 sonucuna yazilir (A6_RESULT icinde "disk").
const DEPLOY_SCRIPT = 'docker/deploy-uat.sh';
function diskGuardProblems(text) {
  const lines = text.split('\n');
  const code = lines.map((l, i) => ({ l, n: i }))
    .filter(({ l }) => !/^\s*#/.test(l));
  const first = (re) => code.find(({ l }) => re.test(l))?.n ?? -1;
  const problems = [];
  const threshold = first(/\bMIN_FREE_GB=/);
  const dfCheck = first(/\bdf\b.*--output=avail/);
  const archive = first(/\bgit archive\b/);
  if (threshold < 0 || dfCheck < 0) problems.push('boş alan eşiği (MIN_FREE_GB ve df --output=avail) yok');
  else if (archive >= 0 && dfCheck > archive) problems.push('boş alan eşiği kaynak aktarımından (git archive) sonra denetleniyor');
  if (first(/\bdocker rmi\b/) < 0) problems.push('saklama kuralı dışındaki imajlar silinmiyor (docker rmi)');
  if (first(/\bdocker builder prune\b.*--reserved-space\b/) < 0) problems.push('derleme önbelleği sınırlanmıyor (docker builder prune --reserved-space)');
  if (first(/^\s*A6_RESULT=.*\bdisk\b/) < 0) problems.push('disk doluluğu A6 sonucuna yazılmıyor');
  return problems;
}

{
  const good = [
    'MIN_FREE_GB=15',
    'free_gb=$(ssh "$SERVER" "df -BG --output=avail / | tail -1")',
    'git archive --format=tar.gz "$COMMIT" src',
    'docker rmi "$img"',
    'docker builder prune -af --reserved-space 10GB',
    'A6_RESULT="A6 ✓ sağlık 3/3, disk %${disk_used}"',
  ];
  const without = (re) => good.filter((l) => !re.test(l)).join('\n');
  const probes = [
    without(/MIN_FREE_GB/),
    without(/docker rmi/),
    without(/builder prune/),
    without(/^A6_RESULT/),
    // esik aktarimdan sonra
    [good[2], good[0], good[1], ...good.slice(3)].join('\n'),
    // yalnizca yorumda gecen komut sayilmaz
    without(/docker rmi/) + '\n# docker rmi eski imajlar',
  ];
  const probesOk = diskGuardProblems(good.join('\n')).length === 0
    && probes.every((t) => diskGuardProblems(t).length === 1);
  if (!probesOk) {
    console.error('✗ Kurulum betiği disk koruması kuralı kendi sınamasını geçemedi');
    failures++;
  } else {
    const problems = diskGuardProblems(read(DEPLOY_SCRIPT));
    if (problems.length) {
      failures++;
      console.error(`✗ ${DEPLOY_SCRIPT} diski korumuyor (runbook §3.7, #450): ${problems.join('; ')}`);
    } else {
      console.log(`✓ ${DEPLOY_SCRIPT}: boş alan eşiği aktarımdan önce, imaj saklama ve önbellek sınırı var, disk A6'da`);
    }
  }
}

process.exit(failures ? 1 : 0);
