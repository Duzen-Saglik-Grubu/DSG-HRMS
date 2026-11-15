// T1 yuk testi (KPO-PERS-1, 2, 5; SYG-PERS-076, 077, 079). Yalnizca SENTETIK yuk yigininda
// calisir (tools/load-test/up.sh); UAT'nin veya uretimin adresine yoneltilmez.
//
// Kullanim: node tools/load-test/personnel-load.mjs <senaryo> [sure_sn]
//   senaryo: list | card | blood-group | prepare
// Ortam:
//   LOAD_PASSWORD  zorunlu; up.sh uretir (yigin basina rastgele, depoda durmaz)
//   BASE           vars. http://127.0.0.1:8090 (yigindaki web/nginx)
//   MAILPIT        vars. http://127.0.0.1:8025
//   USERS          vars. 20 sanal kullanici
//
// Yuk profili (KPO-PERS-1, AN-15): 20 sanal kullanici, her biri sure boyunca istekler
// arasinda 5 sn bekleyerek sayfa acar; ilk 5 sn icinde dagilarak baslar. Bir olcum, ilk
// istegin baslangicindan son fotografin son baytina kadardir. Tarayici gibi ayni anda en cok
// 6 fotograf indirilir. Yanit govdeleri yazdirilmaz; cikti yalnizca sayilardir.
//
// Yontem ve 10.11.2026 sonuclari: docs/33061/TEC.9-dogrulama/raporlar/2026-11-10-t1-performans-olcumu.md

const BASE = process.env.BASE ?? 'http://127.0.0.1:8090';
const MAILPIT = process.env.MAILPIT ?? 'http://127.0.0.1:8025';
const USERS = Number(process.env.USERS ?? 20);
const PASSWORD = process.env.LOAD_PASSWORD ?? '';
const THINK_MS = 5000;
const PHOTO_PARALLEL = 6;
const PAGE_SIZE = 24;
// docker/e2e/seed.sql'deki sentetik yonetici (AccessControl__BootstrapAdministrators).
const ADMIN = { nationalId: '20000000282', birthDate: '1980-01-15', email: 'e2e.yonetici@duzen.com.tr' };
// A Rh+ (kan grubu kodu 3): olcumde en sik deger.
const BLOOD_GROUP_FILTER = '&bloodGroup=3';

const scenario = process.argv[2];
const durationMs = Number(process.argv[3] ?? 600) * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!['list', 'card', 'blood-group', 'prepare'].includes(scenario)) {
  console.error('Kullanim: node personnel-load.mjs <list|card|blood-group|prepare> [sure_sn]');
  process.exit(2);
}
if (PASSWORD.length < 12) {
  console.error('LOAD_PASSWORD yok; betigi tools/load-test/run.sh ile calistirin');
  process.exit(2);
}

async function json(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(BASE + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

/** Mailpit'e dusen dogrulama kodunu okur; ileti govdesi yazdirilmaz. */
async function nextCode(to, since) {
  for (let i = 0; i < 40; i++) {
    const search = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`)).json();
    const fresh = search.messages.find((m) => new Date(m.Created) >= since);
    if (fresh) {
      const { Text } = await (await fetch(`${MAILPIT}/api/v1/message/${fresh.ID}`)).json();
      return /kodunuz: (\d+)/.exec(Text)[1];
    }
    await sleep(500);
  }
  throw new Error('dogrulama kodu gelmedi');
}

/** Sentetik yoneticinin hesabini uyelik akisiyla acar (yigin basina bir kez). */
async function prepare() {
  const base = '/api/v1/identity/registrations';
  const start = await json(base, { method: 'POST', body: { nationalId: ADMIN.nationalId, birthDate: ADMIN.birthDate, email: ADMIN.email } });
  if (start.status >= 300) throw new Error(`uyelik ${start.status}`);
  const id = start.body.registrationId;
  const since = new Date(Date.now() - 2000);
  await json(`${base}/${id}/code`, { method: 'POST', body: { channel: 'email' } });
  const code = await nextCode(ADMIN.email, since);
  const verified = await json(`${base}/${id}/verification`, { method: 'POST', body: { code } });
  if (verified.body?.result !== 'verified') throw new Error('dogrulama basarisiz');
  const account = await json(`${base}/${id}/account`, { method: 'POST', body: { password: PASSWORD } });
  if (account.status >= 300) throw new Error(`hesap ${account.status}`);
  console.log(`yonetici hesabi acildi (${account.status})`);
}

// Ayni hesapla acilan yeni oturum oncekini kapatir (SYG-KMLK-041); bu yuzden her sanal
// kullanicinin kendi hesabi vardir (load.1..20, IK rolu; accounts.sql).
async function signIn(email = ADMIN.email) {
  const r = await json('/api/v1/identity/sessions', { method: 'POST', body: { email, password: PASSWORD } });
  if (r.status !== 200) throw new Error(`giris ${r.status}`);
  return r.body.session.accessToken;
}

/** Govdeyi sonuna kadar okur; durum kodunu doner. */
async function drain(path, token) {
  const response = await fetch(BASE + path, { headers: { authorization: `Bearer ${token}` } });
  await response.arrayBuffer();
  return response.status;
}

async function photos(ids, token) {
  const statuses = [];
  let next = 0;
  async function worker() {
    while (next < ids.length) {
      const id = ids[next++];
      statuses.push(await drain(`/api/v1/personnel/persons/${id}/photo`, token));
    }
  }
  await Promise.all(Array.from({ length: Math.min(PHOTO_PARALLEL, ids.length) }, worker));
  return statuses;
}

async function listOnce(token, totalPages, query) {
  const page = 1 + Math.floor(Math.random() * totalPages);
  const t0 = performance.now();
  const list = await json(`/api/v1/personnel/persons?page=${page}&pageSize=${PAGE_SIZE}${query}`, { token });
  const ids = (list.body?.items ?? []).filter((i) => i.hasPhoto).map((i) => i.personId);
  const statuses = await photos(ids, token);
  return { ms: performance.now() - t0, ok: list.status === 200 && statuses.every((s) => s === 200), photos: ids.length, items: list.body?.items?.length ?? 0 };
}

async function cardOnce(token, personIds) {
  const id = personIds[Math.floor(Math.random() * personIds.length)];
  const t0 = performance.now();
  const card = await json(`/api/v1/personnel/persons/${id}`, { token });
  const photo = card.body?.hasPhoto === false ? 200 : await drain(`/api/v1/personnel/persons/${id}/photo`, token);
  return { ms: performance.now() - t0, ok: card.status === 200 && (photo === 200 || photo === 404), photos: 1, items: 1 };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return NaN;
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, index)];
}

async function run() {
  if (scenario === 'prepare') {
    await prepare();
    return;
  }
  const query = scenario === 'blood-group' ? BLOOD_GROUP_FILTER : '';
  const setupToken = await signIn();
  const first = await json(`/api/v1/personnel/persons?page=1&pageSize=${PAGE_SIZE}${query}`, { token: setupToken });
  const totalPages = Math.max(1, first.body.totalPages);
  const personIds = [];
  if (scenario === 'card') {
    for (let p = 1; p <= Math.min(totalPages, 70); p++) {
      const page = await json(`/api/v1/personnel/persons?page=${p}&pageSize=${PAGE_SIZE}`, { token: setupToken });
      personIds.push(...page.body.items.map((i) => i.personId));
    }
  }
  console.log(`scenario=${scenario} users=${USERS} duration_s=${durationMs / 1000} total=${first.body.totalCount} pages=${totalPages}`);

  const tokens = [];
  for (let u = 0; u < USERS; u++) tokens.push(await signIn(`load.${u + 1}@duzen.com.tr`));
  const samples = [];
  const started = performance.now();
  const deadline = Date.now() + durationMs;
  await Promise.all(tokens.map(async (token) => {
    await sleep(Math.random() * THINK_MS); // kullanicilar ayni anda baslamaz
    while (Date.now() < deadline) {
      try {
        samples.push(scenario === 'card' ? await cardOnce(token, personIds) : await listOnce(token, totalPages, query));
      } catch {
        samples.push({ ms: NaN, ok: false, photos: 0, items: 0 });
      }
      await sleep(THINK_MS);
    }
  }));
  const elapsed = (performance.now() - started) / 1000;

  const ok = samples.filter((s) => s.ok && Number.isFinite(s.ms));
  const sorted = ok.map((s) => s.ms).sort((a, b) => a - b);
  const r = (v) => Math.round(v);
  console.log(JSON.stringify({
    scenario,
    samples: samples.length,
    failed: samples.length - ok.length,
    avg_photos: +(ok.reduce((a, s) => a + s.photos, 0) / Math.max(1, ok.length)).toFixed(1),
    avg_items: +(ok.reduce((a, s) => a + s.items, 0) / Math.max(1, ok.length)).toFixed(1),
    p50: r(percentile(sorted, 50)), p90: r(percentile(sorted, 90)), p95: r(percentile(sorted, 95)), p99: r(percentile(sorted, 99)),
    min: r(sorted[0]), max: r(sorted[sorted.length - 1]),
    pages_per_s: +(samples.length / elapsed).toFixed(2),
  }));
}

run().catch((error) => { console.error(error.message); process.exit(1); });
