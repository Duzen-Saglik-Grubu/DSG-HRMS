#!/usr/bin/env bash
#
# UAT geri donusu (TEC.10; #394, T1 denetimi YB-03).
#
# Kullanim (depo kokunde):
#   ./docker/rollback-uat.sh <surum> [--veritabani <kopya>] [sunucu]
#
#   <surum>        Donulecek surum etiketi; sunucuda dsg-hrms-api:<surum> ve dsg-hrms-web:<surum>
#                  imajlari bulunmalidir (deploy-uat.sh her kurulumda surum etiketini birakir).
#   --veritabani   Kurulum oncesi kopya (/opt/dsg-hrms/yedek-*.sql.gz). Veritabani bu kopyadan
#                  geri yuklenir. Sema donulecek surumden ileriyse ZORUNLUDUR.
#
# Ne yapar:
#   1. Surumun imajlarini ve commit'ini bulur; donulecek surumdeki son migration'i depodan okur
#   2. Veritabanindaki son migration donulecek surumden ileriyse ve kopya verilmediyse DURUR
#   3. Kopya verildiyse: api ve web durur, veritabani silinip kopyadan geri yuklenir, calisma
#      rolu yeniden uygulanir
#   4. Surumun imajlari ":uat" olarak etiketlenir ve yigin baslatilir (sir dosyasina dokunulmaz)
#   5. Dogrular: konteynerler saglikli, /health/ready Healthy, calisan commit ve son migration
#      donulen surumle ayni
#   6. Sunucudaki ve depodaki dagitim kaydina "(geri donus)" satiri yazar
#
# Neden migration'larin Down yolu kullanilmaz? Down, sutun ve tablo dusurur; o surumden sonra
# girilen veri sessizce kaybolur ve ne kayboldugu kaydedilmez. Kopyadan geri yukleme, kopya
# anindaki durumu butunuyle geri getirir; kayip (kopyadan sonra girilen veri) bilinir ve
# kayda yazilir. Runbook §3.6.

set -euo pipefail

TARGET="${1:?Kullanim: rollback-uat.sh <surum> [--kuru] [--veritabani <kopya>] [sunucu]}"
shift
# --kuru: denetimleri yapar ve plani yazar; hicbir seyi degistirmez (prova icin).
DRY_RUN=false
if [[ "${1:-}" == '--kuru' ]]; then DRY_RUN=true; shift; fi
DUMP=''
if [[ "${1:-}" == '--veritabani' ]]; then
  DUMP="${2:?--veritabani bir kopya dosyasi ister}"
  shift 2
fi
SERVER="${1:-root@192.168.3.202}"
APP_DIR="/opt/dsg-hrms"
SECRETS_FILE="/opt/dsg-hrms/secrets/.env.uat"
BASE_URL="https://insankaynaklaritest.duzen.com.tr"
PG=dsg-hrms-uat-postgres

info() { printf '\n\033[1;34m==> %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31mHATA: %s\033[0m\n' "$1" >&2; exit 1; }
psql_q() {
  ssh "$SERVER" "set -a && . $SECRETS_FILE && set +a \
    && docker exec $PG psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -tAc \"$1\""
}

[[ -f docker/compose.uat.yml ]] || fail 'Bu betik depo kokunden calistirilmalidir.'
[[ "$TARGET" =~ ^[A-Za-z0-9._-]+$ ]] || fail "Gecersiz surum etiketi: $TARGET"
# Dagitan (#451): kurulum betigiyle ayni kural; HRMS_DEPLOYER, yoksa git kullanici adi. Basta
# denetlenir: gecersiz ad geri donus yapildiktan sonra kayit adiminda fark edilmesin.
DEPLOYER="${HRMS_DEPLOYER:-$(git config user.name || echo bilinmiyor)}"
if [[ "$DEPLOYER" == *"'"* || "$DEPLOYER" == *'|'* || "$DEPLOYER" == *$'\t'* ]]; then
  fail "Dagitan adinda tek tirnak, | veya sekme olamaz: $DEPLOYER"
fi

info "Donulecek surum: $TARGET"
target_commit=$(ssh "$SERVER" "docker image inspect --format '{{index .Config.Labels \"org.opencontainers.image.revision\"}}' dsg-hrms-api:$TARGET 2>/dev/null" || true)
[[ -n "$target_commit" ]] || fail "Sunucuda dsg-hrms-api:$TARGET yok veya commit etiketi tasimiyor."
ssh "$SERVER" "docker image inspect dsg-hrms-web:$TARGET >/dev/null 2>&1" || fail "Sunucuda dsg-hrms-web:$TARGET yok."
git cat-file -e "$target_commit^{commit}" 2>/dev/null || git fetch -q origin
target_migration=$(git ls-tree --name-only "$target_commit" src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/ \
  | xargs -n1 basename | grep -E '^[0-9]{14}_.*\.cs$' | grep -v '\.Designer\.cs$' | sort | tail -1 | sed 's/\.cs$//')
[[ -n "$target_migration" ]] || fail "$target_commit icin migration listesi okunamadi."
db_migration=$(psql_q 'SELECT max(migration_id) FROM public.__ef_migrations_history')
echo "  Commit: $target_commit"
echo "  Surumun son migration'i: $target_migration"
echo "  Veritabaninin son migration'i: ${db_migration:-yok}"

if [[ -z "$DUMP" && "$db_migration" > "$target_migration" ]]; then
  fail "Veritabani semasi $TARGET'dan ileride. Eski imaj bu semayla calismayabilir; kurulum oncesi kopyayla donun: --veritabani /opt/dsg-hrms/yedek-....sql.gz (runbook §3.6)"
fi

if [[ -n "$DUMP" ]]; then
  [[ "$DUMP" =~ ^/opt/dsg-hrms/yedek-[A-Za-z0-9._-]+\.sql\.gz$ ]] || fail "Kopya /opt/dsg-hrms/yedek-*.sql.gz olmali: $DUMP"
  ssh "$SERVER" "test -r $DUMP" || fail "Sunucuda $DUMP yok."
fi

if [[ "$DRY_RUN" == 'true' ]]; then
  info 'Kuru calisma: degisiklik yapilmadi'
  restore_plan=''
  if [[ -n "$DUMP" ]]; then restore_plan="api ve web durur; veritabani $DUMP'dan geri yuklenir; calisma rolu uygulanir; "; fi
  echo "  Plan: ${restore_plan}dsg-hrms-api:$TARGET ve dsg-hrms-web:$TARGET -> :uat; yigin baslar; saglik, commit ve migration dogrulanir; kayda '(geri donus)' satiri."
  exit 0
fi

if [[ -n "$DUMP" ]]; then
  info 'Veritabani kopyadan geri yukleniyor'
  # Uygulama durur: geri yukleme sirasinda yazma olmaz.
  ssh "$SERVER" "cd $APP_DIR/docker && docker compose -f compose.uat.yml --env-file $SECRETS_FILE stop api web"
  # Veritabani adi duz bir tanimlayicidir (orn. dsg_hrms_uat); tirnak gerekmez, denetlenir.
  ssh "$SERVER" "set -a && . $SECRETS_FILE && set +a \
    && [[ \"\$POSTGRES_DB\" =~ ^[a-z_][a-z0-9_]*\$ ]] \
    && docker exec $PG psql -U \"\$POSTGRES_USER\" -d postgres -v ON_ERROR_STOP=1 -qc \"DROP DATABASE \$POSTGRES_DB WITH (FORCE)\" \
    && docker exec $PG psql -U \"\$POSTGRES_USER\" -d postgres -v ON_ERROR_STOP=1 -qc \"CREATE DATABASE \$POSTGRES_DB\" \
    && gunzip -c $DUMP | docker exec -i $PG psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -v ON_ERROR_STOP=1 -q > /dev/null \
    && echo 'geri yuklendi'"
  ssh "$SERVER" "cd $APP_DIR/docker && set -a && . $SECRETS_FILE && set +a && bash postgres/apply-app-role.sh $PG"
  db_migration=$(psql_q 'SELECT max(migration_id) FROM public.__ef_migrations_history')
  [[ "$db_migration" == "$target_migration" ]] \
    || fail "Kopyanin semasi ($db_migration) surumle ($target_migration) ayni degil; kopya baska bir kurulumun."
fi

info 'Imajlar etiketleniyor ve yigin baslatiliyor'
ssh "$SERVER" "docker tag dsg-hrms-api:$TARGET dsg-hrms-api:uat && docker tag dsg-hrms-web:$TARGET dsg-hrms-web:uat \
  && cd $APP_DIR/docker && docker compose -f compose.uat.yml --env-file $SECRETS_FILE up -d"

info 'Dogrulaniyor'
for i in $(seq 1 24); do
  ready=$(curl -s --max-time 10 "$BASE_URL/health/ready" | grep -o '"status":"[A-Za-z]*"' | head -1 | cut -d'"' -f4 || true)
  [[ "$ready" == 'Healthy' ]] && break
  sleep 5
done
[[ "$ready" == 'Healthy' ]] || fail "/health/ready saglikli degil (durum: ${ready:-yok})"
for c in dsg-hrms-uat-api dsg-hrms-uat-web; do
  running=$(ssh "$SERVER" "docker inspect --format '{{index .Config.Labels \"org.opencontainers.image.revision\"}}' $c")
  [[ "$running" == "$target_commit" ]] || fail "$c donulen commit'i calistirmiyor (calisan: ${running:-etiketsiz})"
done
# Docker ilk saglik yoklamasina kadar "health: starting" gosterir; tek okuma calisan sistemi
# durdurur (#441, deploy-uat.sh ile ayni). "unhealthy" beklenmez.
for i in $(seq 1 24); do
  unhealthy=$(ssh "$SERVER" "docker ps --filter name=dsg-hrms-uat --format '{{.Names}} {{.Status}}' | grep -v '(healthy)' || true")
  [[ -z "$unhealthy" || "$unhealthy" == *'(unhealthy)'* ]] && break
  sleep 5
done
[[ -z "$unhealthy" ]] || fail "Saglikli olmayan konteyner: $unhealthy"

info 'Geri donus kaydediliyor'
AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
# Kosul "if" ile kurulur: "$([[ ... ]] && ...)" kosul yanlisken 1 doner ve set -e atamada betigi
# mesajsiz durdurur (#444; kopyasiz her geri donus kaydi yazamiyordu).
NOTE="geri dönüş; migration \`${target_migration%%_*}\`"
if [[ -n "$DUMP" ]]; then NOTE="$NOTE; veritabanı $(basename "$DUMP")'dan"; fi
ssh "$SERVER" "printf '%s\t%s\t%s\t%s\t%s\n' '$AT' '$TARGET (geri donus)' '$target_commit' '$DEPLOYER' 'rollback' >> $APP_DIR/deployments.log \
  && printf '%s %s\n' '$TARGET' '$target_commit' > $APP_DIR/VERSION"
RECORD=docs/33061/TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md
printf '| %s | %s (geri dönüş) | `%s` | %s | %s |\n' "$AT" "$TARGET" "${target_commit:0:7}" "$DEPLOYER" "$NOTE" >> "$RECORD"
echo "  $RECORD dosyasina satir eklendi; PR ile commit edin."
if [[ -n "$DUMP" ]]; then echo "  Kopya ($DUMP) dogrulamadan sonra silinir: ssh $SERVER rm $DUMP (BK-13)"; fi
printf '\n\033[1;32mGeri donus tamam.\033[0m %s\n' "$TARGET"
