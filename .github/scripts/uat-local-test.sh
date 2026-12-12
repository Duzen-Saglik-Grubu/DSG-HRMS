#!/usr/bin/env bash
#
# Kurulum ve geri donus betiklerinin yerel kipte sinamasi (TEC.10, TEC.13; #493).
#
# T1'de dort betik kusuru ilk canli kullanimda bulundu (#430, #441, #444, #446); kabul adayinin
# ilk kurulumu ve canli geri donus provasi betik hatasiyla durdu. Desen kurallari eklendi ama
# betiklerin davranisi hic calistirilarak sinanmiyordu (T1 modul sonu denetimi C-05).
#
# Bu betik CI'da GECICI bir yigin kurar ve gercek betikleri degistirmeden calistirir:
#   - "ssh" yerine .github/scripts/uat-local/ssh: komut bu makinede calisir;
#   - /opt/dsg-hrms ve sir dosyasi bu calisma icin rastgele sirlarla olusturulur;
#   - alan adi 127.0.0.1'e yonlendirilir; TLS yok, verify-uat.sh duz HTTP'yi secer.
# Senaryo:
#   1. Kurulum (deploy-uat.sh): saglik beklemesi, A6, imaj temizligi, kayit adimi, tools aktarimi
#   2. Yeniden olusturulan API'de dogrulama (verify-uat.sh): saglik beklemesi (#430, #441)
#   3. Kuru geri donus (--kuru): hicbir sey degismez
#   4. Kopyasiz geri donus: kayit adimi (#444)
#   5. Sema ileride ve kopya yokken geri donus DURUR
#   6. Kopyali geri donus: veritabani kopyadan doner, kopyadan sonraki degisiklik kaybolur
#
# GitHub'a ve gercek sunucuya hicbir sey yazmaz. Yalnizca CI'da calistirilir (sudo, /etc/hosts).
#
# Kullanim (depo kokunde, CI'da):  bash .github/scripts/uat-local-test.sh

set -euo pipefail

DOMAIN='insankaynaklaritest.duzen.com.tr'
APP_DIR='/opt/dsg-hrms'
SECRETS_FILE="$APP_DIR/secrets/.env.uat"
RECORD='docs/33061/TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md'
PG='dsg-hrms-uat-postgres'

step() { printf '\n\033[1;35m######## %s\033[0m\n' "$1"; }
ok() { printf '\033[1;32m✓ %s\033[0m\n' "$1"; }
die() { printf '\n\033[1;31m✗ %s\033[0m\n' "$1" >&2; exit 1; }
psql_q() {
  set -a; . "$SECRETS_FILE"; set +a
  docker exec "$PG" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "$1"
}
record_lines() { grep -c '^| 20' "$RECORD" || true; }

[[ -f docker/compose.uat.yml ]] || die 'Depo kokunden calistirilmalidir.'
[[ "${CI:-}" == 'true' ]] || die 'Yalnizca CI calistirilir: /etc/hosts ve /opt/dsg-hrms degisir.'

step 'Hazirlik: ssh yerine yerel kabuk, sunucu dizini, sir dosyasi, alan adi'
export PATH="$PWD/.github/scripts/uat-local:$PATH"
[[ "$(command -v ssh)" == "$PWD/.github/scripts/uat-local/ssh" ]] || die 'ssh yerel kipe yonlenmedi.'
# Sunucu adresi bu makinenin geri donus disi adresi: verify-uat.sh API'nin "disaridan" kapali
# oldugunu bu adresle sinar (API yalnizca 127.0.0.1'e baglidir).
SERVER="runner@$(hostname -I | awk '{print $1}')"
sudo mkdir -p "$APP_DIR/secrets" "$APP_DIR/tls"
sudo chown -R "$(id -u):$(id -g)" "$APP_DIR"
chmod 700 "$APP_DIR/secrets"
umask 077
cat > "$SECRETS_FILE" <<EOF
POSTGRES_DB=dsg_hrms_uat
POSTGRES_USER=postgres
POSTGRES_PASSWORD=$(openssl rand -hex 24)
POSTGRES_PORT=5434
API_PORT=5299
WEB_PORT=80
API_IMAGE=dsg-hrms-api:uat
WEB_IMAGE=dsg-hrms-web:uat
TLS_DIR=$APP_DIR/tls
WEB_TLS_PORT=443
HRMS_APP_DB_PASSWORD=$(openssl rand -hex 32)
PERSONAL_DATA_KEY_K1=$(openssl rand -base64 32)
PARAMETER_PROTECTION_KEY='$(openssl rand -base64 32)'
IDENTITY_CODE_HASH_KEY='$(openssl rand -base64 32)'
IDENTITY_JWT_SIGNING_KEY='$(openssl rand -base64 48)'
NOTIFICATIONS_DELIVERY_MODE=AllowList
NOTIFICATIONS_ALLOWED_RECIPIENTS='Test.A@example.com, 5000000000'
LOGO_CONNECTION_STRING=
EOF
umask 022
echo "127.0.0.1 $DOMAIN" | sudo tee -a /etc/hosts >/dev/null
# Yigin 80 ve 443'e baglanir (sunucudaki gibi). Calistiricida bu portlari tutan bir surec varsa
# kurulum "failed to bind host" ile durur; neden burada acikca yazilir.
busy=$(sudo ss -ltnpH "( sport = :80 or sport = :443 )" || true)
[[ -z "$busy" ]] || die "80/443 calistiricida dolu: $busy"
export HRMS_DEPLOYER='CI (yerel kip)'
# PR'da kurulan commit birlestirme commit'idir: main'in atasi degil ve kendi CI'i bu calismadir.
export ALLOW_NON_MAIN=1 ALLOW_FAILED_CI=1
# CI calisticisinda DHCP istemcisi (UDP 68) aciktir; sunucuda yoktur. A6 port denetimi
# bu porta yalnizca burada izin verir.
export HRMS_A6_EXTRA_PORTS=68
ok "sunucu $SERVER, dizin $APP_DIR"

step '1. Kurulum (deploy-uat.sh)'
before=$(record_lines)
./docker/deploy-uat.sh "$SERVER"
VERSION=$(cut -d' ' -f1 "$APP_DIR/VERSION")
COMMIT=$(git rev-parse HEAD)
[[ "$(cut -d' ' -f2 "$APP_DIR/VERSION")" == "$COMMIT" ]] || die 'VERSION dosyasi kurulan commit degil.'
[[ "$(record_lines)" -eq $((before + 1)) ]] || die 'Kurulum depodaki kayda satir yazmadi.'
tail -1 "$RECORD" | grep -q 'A6 ✓' || die 'Kayit satirinda A6 sonucu yok.'
tail -1 "$APP_DIR/deployments.log" | grep -q "$COMMIT" || die 'Sunucu kaydinda commit yok.'
[[ -d "$APP_DIR/tools/load-test" ]] || die 'tools/load-test aktarilmadi (#446).'
ok "kuruldu: $VERSION; kayit satiri ve sunucu kaydi yazildi; tools aktarildi"

step '2. Yeniden olusturulan API hazir olmadan dogrulama baslar (#430, #441)'
(cd "$APP_DIR/docker" && docker compose -f compose.uat.yml --env-file "$SECRETS_FILE" up -d --force-recreate api web >/dev/null 2>&1)
./docker/verify-uat.sh --commit "$COMMIT" "$SERVER" >/dev/null
ok 'dogrulama saglik beklemesiyle gecti'

step '2b. Ortam dosyasi degisip API yeniden olusturulmazsa dogrulama durur (#477)'
# 07.12.2026: liste dosyada guncellendi, API "docker restart" ile baslatildi, eski listeyle calisti.
# Kopya sir dizinine konmaz: A6 orada .env.uat disinda dosya gorurse baska nedenle durur.
secrets_copy=$(mktemp)
cp "$SECRETS_FILE" "$secrets_copy"
sed -i "s/^NOTIFICATIONS_ALLOWED_RECIPIENTS=.*/NOTIFICATIONS_ALLOWED_RECIPIENTS='Test.A@example.com, 5000000000, test.b@example.com'/" "$SECRETS_FILE"
docker restart dsg-hrms-uat-api >/dev/null
if out=$(./docker/verify-uat.sh --commit "$COMMIT" "$SERVER" 2>&1); then die 'Izin listesi ayrisirken dogrulama gecti.'; fi
grep -q 'izin listesi ortam dosyasindan farkli' <<<"$out" || die "Beklenen mesaj yok: $(tail -3 <<<"$out")"
cp "$secrets_copy" "$SECRETS_FILE"; rm -f "$secrets_copy"
./docker/verify-uat.sh --commit "$COMMIT" "$SERVER" >/dev/null
ok 'ayrisma yakalandi; dosya geri alininca dogrulama gecti'

step '3. Kuru geri donus: hicbir sey degismez'
before=$(record_lines)
out=$(./docker/rollback-uat.sh "$VERSION" --kuru "$SERVER")
grep -q 'Plan:' <<<"$out" || die 'Kuru calisma plani yazmadi.'
[[ "$(record_lines)" -eq "$before" ]] || die 'Kuru calisma kayda yazdi.'
ok 'plan yazildi, kayit degismedi'

step '4. Kopyasiz geri donus (#444)'
./docker/rollback-uat.sh "$VERSION" "$SERVER"
[[ "$(record_lines)" -eq $((before + 1)) ]] || die 'Kopyasiz geri donus kayda yazmadi.'
tail -1 "$RECORD" | grep -q '(geri dönüş)' || die 'Kayit satiri geri donus degil.'
tail -1 "$RECORD" | grep -q 'A6 ✓' || die 'Geri donus kaydinda A6 sonucu yok.'
ok 'geri donuldu ve kaydedildi'

step '5. Sema ileride ve kopya yokken geri donus durur'
# Kurulum oncesi kopya, deploy-uat.sh'in aldigi bicimde ve adla alinir.
DUMP="$APP_DIR/yedek-$(date -u +%Y%m%dT%H%M%SZ)-${VERSION}.sql.gz"
set -a; . "$SECRETS_FILE"; set +a
( umask 077; docker exec "$PG" pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > "$DUMP" )
test -s "$DUMP" || die 'Kopya alinamadi.'
# Kopyadan sonra: ileri bir sema ve bir isaret tablosu. Kopyali donus ikisini de silmeli.
psql_q "INSERT INTO public.__ef_migrations_history (migration_id, product_version) VALUES ('99999999999999_CiIleriSema', 'ci')" >/dev/null
psql_q 'CREATE TABLE public.ci_kopyadan_sonra (id int)' >/dev/null
before=$(record_lines)
if out=$(./docker/rollback-uat.sh "$VERSION" "$SERVER" 2>&1); then die 'Sema ilerideyken kopyasiz geri donus durmadi.'; fi
grep -q 'semasi .* ileride' <<<"$out" || die "Beklenen mesaj yok: $out"
[[ "$(record_lines)" -eq "$before" ]] || die 'Duran geri donus kayda yazdi.'
ok 'durdu, kayda yazmadi'

step '6. Kopyali geri donus'
./docker/rollback-uat.sh "$VERSION" --veritabani "$DUMP" "$SERVER"
[[ -z "$(psql_q "SELECT 1 FROM pg_tables WHERE tablename = 'ci_kopyadan_sonra'")" ]] || die 'Kopyadan sonraki tablo duruyor; veritabani kopyadan donmedi.'
[[ -z "$(psql_q "SELECT 1 FROM public.__ef_migrations_history WHERE migration_id = '99999999999999_CiIleriSema'")" ]] || die 'Ileri sema satiri duruyor.'
tail -1 "$RECORD" | grep -q "$(basename "$DUMP")" || die 'Kayitta kopya adi yok.'
ok 'veritabani kopyadan dondu; kopyadan sonraki degisiklik yok; kayitta kopya adi var'

step 'Sonuc'
rm -f "$DUMP"
git checkout -- "$RECORD"
ok 'kurulum ve geri donus betikleri yerel kipte sinandi'
