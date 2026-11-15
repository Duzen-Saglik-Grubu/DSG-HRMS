#!/usr/bin/env bash
#
# Sentetik yuk yiginini kurar (#381, #397). KPO-PERS-1, 2, 5 bu yiginda olculur.
#
# Neden ayri yigin? Gercek UAT'de liste ve kart olcumu gercek bir oturumla yapilmak zorundadir;
# 10 dakikalik profil gercek kisiler icin binlerce goruntuleme kaydi yazar ve bu kayitlar
# degistirilemez, 10 yil saklanir (KR-109). Bu yigin ayni sunucuda, ayni imajlarla olcer ve
# UAT'nin kayitlarina iz birakmaz.
#
#   1. Anahtarlari ve olcum parolasini rastgele uretir ($WORK/load.env; depoda durmaz)
#   2. PostgreSQL ve Mailpit'i baslatir (UAT'den ayri proje: dsg-hrms-yuk; portlar 127.0.0.1)
#   3. Semayi dagitimin idempotent betigiyle uygular (UAT ile ayni yol)
#   4. Uctan uca tohumunu ve sentetik yuk tohumunu yukler (seed-gen.mjs)
#   5. Uygulamayi kisitli calisma roluyle baslatir (hrms_app; UAT ile ayni)
#   6. Sentetik yoneticinin hesabini uyelik akisiyla, 20 olcum hesabini SQL ile acar
#
# Kullanim (UAT sunucusunda, depo kokunde /opt/dsg-hrms):
#   bash tools/load-test/up.sh
# Ortam (hepsi istege bagli):
#   LOAD_IMAGE_TAG  imaj etiketi (vars. uat)
#   LOAD_SCHEMA     sema betigi (vars. sema.sql; deploy-uat.sh sunucuya koyar)
#   LOAD_PERSONS    kisi sayisi (vars. 1378; UAT 10.11.2026)
#   LOAD_ACTIVE     aktif kisi sayisi (vars. 565)
#   LOAD_WORK       is klasoru (vars. $TMPDIR/dsg-hrms-yuk)
#
# Kapatma: bash tools/load-test/down.sh (kapsayicilar, ag, birimler ve is klasoru silinir).

set -euo pipefail
# shellcheck source=tools/load-test/lib.sh
. "$(dirname "$0")/lib.sh"

export LOAD_IMAGE_TAG="${LOAD_IMAGE_TAG:-uat}"
SCHEMA="${LOAD_SCHEMA:-sema.sql}"
PERSONS="${LOAD_PERSONS:-1378}"
ACTIVE="${LOAD_ACTIVE:-565}"

if [ ! -f "$SCHEMA" ]; then
  echo "Sema betigi yok: $SCHEMA. UAT'de deploy-uat.sh uretir; yerelde README §3.2." >&2
  exit 1
fi
if ! docker image inspect "dsg-hrms-api:$LOAD_IMAGE_TAG" "dsg-hrms-web:$LOAD_IMAGE_TAG" > /dev/null 2>&1; then
  echo "Imajlar yok: dsg-hrms-api:$LOAD_IMAGE_TAG, dsg-hrms-web:$LOAD_IMAGE_TAG" >&2
  exit 1
fi
if [ -n "$(docker ps -aq --filter "label=com.docker.compose.project=$PROJECT")" ]; then
  echo "Yuk yigini zaten var; once: bash tools/load-test/down.sh" >&2
  exit 1
fi

echo '==> Anahtarlar ve olcum parolasi (rastgele; ekrana yazilmaz)'
umask 077
mkdir -p "$WORK"
key() { head -c 32 /dev/urandom | base64 | tr -d '\n'; }
# Parola: harf ve rakam, 24 karakter (boru erken kapanmasin diye kesme bash'te yapilir).
password=$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9')
{
  echo "E2E_CODE_HASH_KEY=$(key)"
  echo "E2E_JWT_SIGNING_KEY=$(key)"
  echo "E2E_PARAMETER_PROTECTION_KEY=$(key)"
  echo "E2E_PERSONAL_DATA_KEY=$(key)"
  echo "LOAD_PASSWORD=Yuk-${password:0:24}"
  echo "LOAD_IMAGE_TAG=$LOAD_IMAGE_TAG"
} > "$WORK/load.env"
load_env

echo '==> Veritabani ve Mailpit'
"${COMPOSE[@]}" up -d --wait postgres mailpit
PSQL=("${COMPOSE[@]}" exec -T postgres psql -U postgres -d dsg_hrms -v ON_ERROR_STOP=1 -q)

echo "==> Sema ($SCHEMA)"
"${PSQL[@]}" < "$SCHEMA" > /dev/null

echo "==> Sentetik veri: uctan uca tohumu ve $PERSONS kisi ($ACTIVE aktif)"
"${PSQL[@]}" < docker/e2e/seed.sql
KEY="$E2E_PERSONAL_DATA_KEY" run_node tools/load-test/seed-gen.mjs "$PERSONS" "$ACTIVE" tools/load-test/synthetic-photo.jpg > "$WORK/seed.sql"
"${PSQL[@]}" < "$WORK/seed.sql"

echo '==> Uygulama rolu'
# Parola compose.e2e.yml'deki baglanti dizesiyle ayni; yalnizca bu atilabilir yigin icindir.
{ printf '%s\n' '\set app_role hrms_app' '\set app_password e2e-uygulama-test'; cat docker/postgres/app-role.sql; } | "${PSQL[@]}"

echo "==> API ve web (dsg-hrms-*:$LOAD_IMAGE_TAG; yeniden derlenmez)"
"${COMPOSE[@]}" up -d --no-build --wait api web
for _ in $(seq 1 60); do
  curl -fsS -o /dev/null http://127.0.0.1:8090/api/v1/identity/public-settings && break
  sleep 2
done

echo '==> Olcum hesaplari'
run_node tools/load-test/personnel-load.mjs prepare
accounts=$("${COMPOSE[@]}" exec -T postgres psql -U postgres -d dsg_hrms -v ON_ERROR_STOP=1 -qAt < tools/load-test/accounts.sql | tail -1)
if [ "$accounts" != "20" ]; then
  echo "Olcum hesaplari acilamadi (beklenen 20, bulunan $accounts)" >&2
  exit 1
fi

echo '==> Yigin hazir; toplamlar (yalnizca sayilar):'
"${COMPOSE[@]}" exec -T postgres psql -U postgres -d dsg_hrms -At -F ' | ' -c "
  SELECT 'kisi', count(*)::text FROM personnel.person
  UNION ALL SELECT 'aktif kisi', count(DISTINCT person_id)::text FROM personnel.employment WHERE is_active
  UNION ALL SELECT 'fotograf', count(*)::text FROM personnel.person_photo
  UNION ALL SELECT 'kan grubu kayitli', count(*)::text FROM personnel.person_sensitive WHERE blood_group IS NOT NULL
  UNION ALL SELECT 'olcum hesabi', '$accounts'"
echo 'Olcum: bash tools/load-test/run.sh <list|card|blood-group> [sure_sn]'
