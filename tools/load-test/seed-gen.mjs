// Yuk testi icin SENTETIK tohum (KPO-PERS-1, 2, 5). Gercek kisi yoktur: adlar uydurmadir,
// TCKN'ler 3 ile baslayan, sagdama gecmeyen uydurma numaralardir; fotograf tek bir sentetik
// goruntudur (synthetic-photo.jpg: gurultulu renk gecisi, 300 x 400).
//
// Kullanim: KEY=<base64 32 bayt> node tools/load-test/seed-gen.mjs <kisi> <aktif> <foto.jpg> > seed.sql
//
// Dagilim UAT toplamlarina gore (10.11.2026): aktiflerin %83'unde, ayrilanlarin %50'sinde
// fotograf. Kan grubu BILEREK herkeste vardir (UAT'de aktiflerin %15'i): suzgec kapsamdaki
// degerleri bellekte cozdugu icin (SYG-PERS-063) en kotu durumda olculur.
//
// KEY, yiginin PersonalDataProtection:Keys:k1 degeridir; up.sh uretir. Kan grubu uygulamanin
// bicimiyle sifrelenir: "k1:<nonce>:<sifreli+etiket>", AES-256-GCM, AAD
// "personnel.person_sensitive|blood_group|<kisinin public_id'si>" (ADR-0020 §1).
//
// Tohum olculen surumun semasina gore yazilmistir (v0.2.0-89-g6dbe9d5, 35 migration). Sema
// degisirse psql ON_ERROR_STOP ile durur; tohum o zaman semaya uyarlanir.
import { createCipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const [count, active, photoPath] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const key = Buffer.from(process.env.KEY ?? '', 'base64');
if (key.length !== 32 || !count || !photoPath || !(active <= count)) {
  throw new Error('kullanim: KEY=... node seed-gen.mjs <kisi> <aktif> <foto.jpg>');
}

const photo = readFileSync(photoPath);
const photoHash = createHash('sha256').update(photo).digest('hex').toUpperCase();
const firstNames = ['Ali', 'Ayse', 'Can', 'Deniz', 'Elif', 'Emre', 'Fatma', 'Gul', 'Hakan', 'Irmak', 'Kerem', 'Leyla', 'Mert', 'Nazli', 'Oguz', 'Pelin', 'Selin', 'Tolga', 'Umut', 'Zeynep'];
const lastNames = ['Yukdeneme', 'Olcum', 'Sentetik', 'Ornekoglu', 'Testkaya', 'Denemeci', 'Sinamaz', 'Yapay', 'Uydurma', 'Kurgusal'];
// A Rh+ en sik; dagilim kabaca Turkiye ortalamasi.
const bloodWeights = [[1, 29], [2, 4], [3, 37], [4, 6], [5, 14], [6, 2], [7, 7], [8, 1]];
const pick = (weights) => {
  let r = Math.random() * weights.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of weights) if ((r -= w) < 0) return v;
  return weights[0][0];
};
const date = (from, to) => new Date(from + Math.random() * (to - from)).toISOString().slice(0, 10);
const sq = (s) => `'${s.replaceAll("'", "''")}'`;

function encrypt(plain, publicId) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce, { authTagLength: 16 });
  cipher.setAAD(Buffer.from(`personnel.person_sensitive|blood_group|${publicId}`, 'utf8'));
  const sealed = Buffer.concat([cipher.update(Buffer.from(plain, 'utf8')), cipher.final(), cipher.getAuthTag()]);
  return `k1:${nonce.toString('base64')}:${sealed.toString('base64')}`;
}

const people = Array.from({ length: count }, (_, i) => ({
  n: i + 1,
  publicId: randomUUID(),
  nationalId: `3${String(1000000000 + i).slice(1)}0`.slice(0, 11),
  first: firstNames[i % firstNames.length],
  last: `${lastNames[Math.floor(i / firstNames.length) % lastNames.length]}${Math.floor(i / 200) || ''}`,
  birth: date(Date.UTC(1960, 0, 1), Date.UTC(2004, 0, 1)),
  hire: date(Date.UTC(2005, 0, 1), Date.UTC(2025, 0, 1)),
  blood: pick(bloodWeights),
  termination: i < active ? null : date(Date.UTC(2015, 0, 1), Date.UTC(2026, 9, 1)),
  photo: Math.random() < (i < active ? 0.83 : 0.5),
}));

const out = [];
out.push('-- SENTETIK yuk testi tohumu; gercek kisi yoktur. Ureten: tools/load-test/seed-gen.mjs', 'BEGIN;');
out.push('CREATE TEMP TABLE load_photo (content bytea NOT NULL);');
out.push(`INSERT INTO load_photo VALUES (decode('${photo.toString('hex')}', 'hex'));`);
out.push(`INSERT INTO organization.branch (company_id, logo_number, name, city, created_at, public_id)
SELECT c.id, 100 + g, 'Yuk Sube ' || g, (ARRAY['Ankara','Istanbul','Izmir','Bursa','Antalya'])[1 + g % 5], now(), gen_random_uuid()
FROM organization.company c CROSS JOIN generate_series(1, 30) g WHERE c.logo_firm_number = 1;`);
out.push(`INSERT INTO organization.department (company_id, logo_number, name, created_at, public_id)
SELECT c.id, 100 + g, 'Yuk Birim ' || g, now(), gen_random_uuid()
FROM organization.company c CROSS JOIN generate_series(1, 40) g WHERE c.logo_firm_number = 1;`);

for (let i = 0; i < people.length; i += 500) {
  const rows = people.slice(i, i + 500).map((p) =>
    `(${sq(p.nationalId)}, ${sq(p.first)}, ${sq(p.last)}, '${p.birth}', 'load.${p.n}@duzen.com.tr', false, null, now(), '${p.publicId}', ${1 + (p.n % 2)}, ${p.n % 3 === 0 ? 1 : 2})`);
  out.push(`INSERT INTO personnel.person (national_id, first_name, last_name, birth_date, email, is_email_shared, mobile_phone, created_at, public_id, gender, marital_status) VALUES\n${rows.join(',\n')};`);
}
// Arama anahtari uygulamanin kuraliyla (#306): Turkce harfler ASCII'ye, sonra kucuk harf.
out.push(`UPDATE personnel.person SET search_key = lower(translate(concat_ws(' ', NULLIF(btrim(first_name), ''), NULLIF(btrim(last_name), ''), NULLIF(btrim(previous_surname), '')), 'ÇĞIİÖŞÜçğıöşü', 'cgiiosucgiosu')) WHERE national_id LIKE '3%';`);

const values = people.map((p) => {
  const end = p.termination ? `'${p.termination}'::date` : 'NULL::date';
  return `('${p.publicId}'::uuid, ${p.n}, '${p.hire}'::date, ${end}, ${sq(encrypt(String(p.blood), p.publicId))}, ${p.photo})`;
});
out.push('CREATE TEMP TABLE load_person (public_id uuid, n int, hire date, termination date, blood text, has_photo boolean);');
for (let i = 0; i < values.length; i += 500) out.push(`INSERT INTO load_person VALUES\n${values.slice(i, i + 500).join(',\n')};`);

out.push(`INSERT INTO personnel.employment (person_id, registry_code, company_id, hire_date, termination_date, is_active, logo_ref, created_at, public_id)
SELECT p.id, 'Y' || lpad(y.n::text, 5, '0'), c.id, LEAST(y.hire, COALESCE(y.termination, y.hire)), y.termination, y.termination IS NULL, 800000 + y.n, now(), gen_random_uuid()
FROM load_person y JOIN personnel.person p ON p.public_id = y.public_id CROSS JOIN organization.company c WHERE c.logo_firm_number = 1;`);
out.push(`INSERT INTO personnel.employment_assignment (employment_id, valid_from, valid_to, company_id, branch_id, department_id, title_code, status_code, occupation_code, occupation_name, created_at, public_id)
SELECT e.id, DATE '2026-11-01', NULL, e.company_id, b.id, d.id, '1', 'A', '2511.01', 'Yuk Meslegi', now(), gen_random_uuid()
FROM load_person y JOIN personnel.person p ON p.public_id = y.public_id JOIN personnel.employment e ON e.person_id = p.id
JOIN organization.branch b ON b.company_id = e.company_id AND b.logo_number = 100 + 1 + y.n % 30
JOIN organization.department d ON d.company_id = e.company_id AND d.logo_number = 100 + 1 + y.n % 40;`);
out.push(`INSERT INTO personnel.person_sensitive (person_id, address, blood_group, created_at, public_id)
SELECT p.id, NULL, y.blood, now(), gen_random_uuid() FROM load_person y JOIN personnel.person p ON p.public_id = y.public_id;`);
out.push(`INSERT INTO personnel.person_photo (person_id, content, source_hash, created_at, public_id)
SELECT p.id, f.content, '${photoHash}', now(), gen_random_uuid() FROM load_person y JOIN personnel.person p ON p.public_id = y.public_id CROSS JOIN load_photo f WHERE y.has_photo;`);
out.push('COMMIT;', 'ANALYZE;');
process.stdout.write(out.join('\n') + '\n');
process.stderr.write(`persons=${count} active=${active} with_photo=${people.filter((p) => p.photo).length} photo_bytes=${photo.length} a_rh_pos=${people.filter((p) => p.blood === 3).length}\n`);
