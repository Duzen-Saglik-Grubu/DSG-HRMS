#!/usr/bin/env bash
#
# UAT dogrulamasi (A6) - kurulumdan bagimsiz (TEC.10, #490).
#
# Kullanim (depo kokunde):
#   ./docker/verify-uat.sh [--commit SHA] [--since ZAMAN] [--record "olay"] [sunucu]
#
#   --commit  Calismasi beklenen commit. Verilmezse sunucudaki VERSION dosyasindan okunur.
#   --since   API gunlugunde hata aranacak baslangic (UTC, ISO 8601). Verilmezse API
#             kapsayicisinin basladigi an.
#   --record  Dogrulama gecerse dagitim kaydina "(doğrulama)" satiri yazar: sunucudaki
#             deployments.log ve depodaki uat-dagitim-kaydi.md. "olay" satira yazilir
#             (ornek: "yeniden başlatma", "izin listesi güncellendi").
#
# Ne zaman calistirilir?
#   - deploy-uat.sh her kurulumun sonunda cagirir (--commit, --since ile).
#   - Sunucuda elle yapilan her islemin SON ADIMI olarak (--record ile): yeniden baslatma,
#     ortam dosyasi degisikligi, sertifika yenilemesi (runbook §3.5, §5, §7.2, §10.2).
#
# Neden ayri? A6 yalnizca deploy-uat.sh icindeydi. Kurulum disi elle islemler dogrulanmadi:
# 13.11 karsilastirmasiz silme, 01.12 sertifika nginx'e kopyalanmadi, 07.12 "docker restart"
# ile izin listesi ayristi (#423, #477). Uc olay da gunler sonra elle fark edildi (#490).
#
# Salt okunur. --record verilmedikce sunucuya ve depoya hicbir sey yazmaz. Sir, adres ve
# telefon yazdirilmaz; izin listesi yalnizca sayi ve esitlikle karsilastirilir.
#
# Cikti: ilerleme stderr'e, tek satirlik A6 ozeti stdout'a yazilir. Herhangi bir kontrol
# duserse betik mesajla ve 1 koduyla biter.

set -euo pipefail

SERVER='root@192.168.3.202'
APP_DIR="/opt/dsg-hrms"
SECRETS_FILE="/opt/dsg-hrms/secrets/.env.uat"
DOMAIN="insankaynaklaritest.duzen.com.tr"
RENEW_HOOK="/usr/local/sbin/dsg-renew-tls.sh"
# Bekleyen yeniden baslatma en cok bu kadar gun kalabilir (#490; konfigurasyon denetimi D-14:
# guvenlik guncellemeleri iki hafta etkin olmadi).
MAX_REBOOT_DAYS=7

COMMIT=''
SINCE=''
RECORD_EVENT=''
while [[ $# -gt 0 ]]; do
  case "$1" in
    --commit) COMMIT="$2"; shift 2 ;;
    --since) SINCE="$2"; shift 2 ;;
    --record) RECORD_EVENT="$2"; shift 2 ;;
    -*) printf 'Bilinmeyen secenek: %s\n' "$1" >&2; exit 2 ;;
    *) SERVER="$1"; shift ;;
  esac
done

info() { printf '\n\033[1;34m==> %s\033[0m\n' "$1" >&2; }
note() { printf '  %s\n' "$1" >&2; }
fail() { printf '\n\033[1;31mHATA (A6): %s\033[0m\n' "$1" >&2; exit 1; }

[[ -f docker/compose.uat.yml ]] || fail 'Bu betik depo kokunden calistirilmalidir.'

if [[ -n "$RECORD_EVENT" ]]; then
  # Dagitan (#451): kurulum betigiyle ayni kural; iki kayda ayni deger yazilir.
  DEPLOYER="${HRMS_DEPLOYER:-$(git config user.name || echo bilinmiyor)}"
  for v in "$DEPLOYER" "$RECORD_EVENT"; do
    if [[ "$v" == *"'"* || "$v" == *'|'* || "$v" == *$'\t'* ]]; then
      fail "Dagitan ve olay metninde tek tirnak, | veya sekme olamaz: $v"
    fi
  done
fi

info 'Beklenen surum'
SERVER_VERSION=$(ssh "$SERVER" "cat $APP_DIR/VERSION 2>/dev/null || true")
VERSION="${SERVER_VERSION%% *}"
if [[ -z "$COMMIT" ]]; then
  COMMIT="${SERVER_VERSION##* }"
  [[ -n "$COMMIT" && "$COMMIT" != "$SERVER_VERSION" ]] || fail "Sunucuda $APP_DIR/VERSION okunamadi; --commit verin."
fi
git cat-file -e "$COMMIT^{commit}" 2>/dev/null || git fetch -q origin \
  || fail "$COMMIT depoda yok ve origin alinamadi."
git cat-file -e "$COMMIT^{commit}" 2>/dev/null || fail "$COMMIT depoda yok."
REPO_MIGRATION=$(git ls-tree --name-only "$COMMIT" src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/ \
  | xargs -n1 basename | grep -E '^[0-9]{14}_.*\.cs$' | grep -v '\.Designer\.cs$' | sort | tail -1 | sed 's/\.cs$//')
note "Commit: ${COMMIT:0:7}  Surum: ${VERSION:-bilinmiyor}"

info 'Sir dizini ve veritabani kopyalari'
# Sir dizininde .env.uat'tan baska dosya olmamali (#391, D-09). Yalnizca dosya ADLARI okunur.
extra_secrets=$(ssh "$SERVER" "ls -A $(dirname "$SECRETS_FILE") | grep -vx '.env.uat' || true")
[[ -z "$extra_secrets" ]] \
  || fail "Sir dizininde .env.uat disinda dosya var: $(tr '\n' ' ' <<<"$extra_secrets"). Kayit disi sir kopyasidir; silin ya da gerekcesini bilgi kayit defterine yazin (runbook §2.2)."
# Veritabani kopyasi en gec 7 gun tutulur (KR-144, BK-13).
expired_dumps=$(ssh "$SERVER" "find $APP_DIR -maxdepth 1 -name 'yedek-*.sql.gz' -mtime +6 -printf '%f '" || true)
[[ -z "$expired_dumps" ]] \
  || fail "7 gunu gecmis veritabani kopyasi var: $expired_dumps (KR-144, runbook §3.6)."

info 'Web, saglik uclari ve TLS'
# Sertifika varsa yigin TLS ile calisir; duz HTTP 200 degil 301 doner.
if ssh "$SERVER" "test -r $APP_DIR/tls/fullchain.pem"; then
  TLS_ENABLED=true
  BASE_URL="https://${DOMAIN}"
else
  TLS_ENABLED=false
  BASE_URL="http://${DOMAIN}"
fi
note "Adres: $BASE_URL"

for i in $(seq 1 20); do
  status=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$BASE_URL/" || true)
  [[ "$status" == '200' ]] && break
  sleep 5
done
[[ "${status:-}" == '200' ]] || fail "Web arayuzu yanit vermiyor (son durum: ${status:-yok})"

# Web (nginx) API'den once hazir olur; API henuz dinlemiyorsa /health/ready 502 doner (#430).
for i in $(seq 1 24); do
  health=$(curl -s --max-time 10 "$BASE_URL/health/ready" || true)
  grep -q '"status":"Healthy"' <<<"$health" && break
  sleep 5
done
grep -q '"status":"Healthy"' <<<"$health" || fail "Saglik kontrolu basarisiz: $health"

# "curl -k" KULLANILMAZ: dogrulamayi kapatmak kontrolu islevsiz kilar.
CERT_NOTE=''
if [[ "$TLS_ENABLED" == 'true' ]]; then
  redirect_status=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "http://${DOMAIN}/" || true)
  [[ "$redirect_status" == '301' ]] || fail "HTTP, HTTPS'e yonlendirmiyor (durum: ${redirect_status:-yok})"
  redirect_target=$(curl -s -o /dev/null -w '%{redirect_url}' --max-time 5 "http://${DOMAIN}/" || true)
  [[ "$redirect_target" == https://* ]] || fail "Yonlendirme HTTPS'e gitmiyor: ${redirect_target:-yok}"

  # Sunulan sertifika certbot'un aldigiyla ayni mi? (#386: 01.12.2026'da yenilenen sertifika
  # nginx'e kopyalanmadi, eskisi sunuldu.) Karsilastirma sunucuda yapilir.
  fingerprints=$(ssh "$SERVER" "openssl x509 -in /etc/letsencrypt/live/$DOMAIN/fullchain.pem -noout -fingerprint -sha256 | cut -d= -f2; \
    echo | openssl s_client -connect 127.0.0.1:443 -servername $DOMAIN 2>/dev/null | openssl x509 -noout -fingerprint -sha256 | cut -d= -f2")
  [[ "$(sed -n 1p <<<"$fingerprints")" == "$(sed -n 2p <<<"$fingerprints")" && -n "$(sed -n 2p <<<"$fingerprints")" ]] \
    || fail "Sunulan sertifika certbot'un aldigi sertifika degil; kanca calismamis olabilir: $RENEW_HOOK (runbook §7.2 adim 5)"

  # Yenileme yapilandirmasinda kanca (#386, C-11). "certbot certonly" kancasiz calisirsa
  # yapilandirmadaki renew_hook silinir; bir sonraki yenileme sertifikayi yine kopyalamaz.
  ssh "$SERVER" "grep -qx 'renew_hook = $RENEW_HOOK' /etc/letsencrypt/renewal/$DOMAIN.conf" \
    || fail "Yenileme yapilandirmasinda kanca yok: /etc/letsencrypt/renewal/$DOMAIN.conf (renew_hook = $RENEW_HOOK; runbook §7.2)"
  cert_end=$(ssh "$SERVER" "openssl x509 -in $APP_DIR/tls/fullchain.pem -noout -enddate | cut -d= -f2")
  CERT_NOTE=", sertifika ($(date -u -d "$cert_end" +%d.%m.%Y 2>/dev/null || echo "$cert_end"))"
fi

# API ve veritabani DISARIYA KAPALI olmali (runbook §1).
# tek-deneme: yanit BEKLENMEZ; ulasilamamak dogru sonuctur (#430 kurali disinda).
server_ip="${SERVER#*@}"
external_status=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "http://$server_ip:5299/health/live" || true)
[[ "$external_status" == '000' ]] || fail "API disariya acik gorunuyor (durum: $external_status)"

info 'Uygulama rolu ve calisan surum'
# Uygulama sahip olmayan calisma roluyle mi bagli? (#244, B-01; R-31) Parola yazdirilmaz.
app_user=$(ssh "$SERVER" "docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' dsg-hrms-uat-api \
  | grep '^Database__Hrms=' | grep -o 'Username=[^;]*' | cut -d= -f2")
[[ -n "$app_user" && "$app_user" != 'postgres' ]] || fail "API calisma roluyle baglanmiyor (kullanici: ${app_user:-yok})"
role_flags=$(ssh "$SERVER" "cd $APP_DIR/docker && set -a && . $SECRETS_FILE && set +a \
  && docker exec dsg-hrms-uat-postgres psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -tAc \\
     \"SELECT rolsuper::text || ',' || (SELECT count(*) FROM pg_stat_activity WHERE usename = '$app_user')::text FROM pg_roles WHERE rolname = '$app_user'\"")
[[ "${role_flags%%,*}" == 'false' ]] || fail "Calisma rolu super kullanici veya yok ($app_user: ${role_flags:-yok})"
[[ "${role_flags##*,}" -gt 0 ]] || fail "API veritabanina $app_user ile baglanmamis"
note "Uygulama rolu: $app_user (super kullanici degil, ${role_flags##*,} baglanti)"

# Calisan konteynerler beklenen commit'ten mi? Eski bir imaj ayakta kaldiysa kayit yanlis
# bir surumu gosterirdi.
for c in dsg-hrms-uat-api dsg-hrms-uat-web; do
  running=$(ssh "$SERVER" "docker inspect --format '{{index .Config.Labels \"org.opencontainers.image.revision\"}}' $c")
  [[ "$running" == "$COMMIT" ]] || fail "$c beklenen commit'i calistirmiyor (beklenen: ${COMMIT:0:7}, calisan: ${running:-etiketsiz})"
done

info 'A6'
# Konteynerler saglikli. Docker ilk saglik yoklamasina kadar "health: starting" gosterir; tek okuma
# 18.11.2026'da calisan bir sistemi durdurdu (#441). "unhealthy" beklenmez.
for i in $(seq 1 24); do
  unhealthy=$(ssh "$SERVER" "docker ps --filter name=dsg-hrms-uat --format '{{.Names}} {{.Status}}' | grep -v '(healthy)' || true")
  [[ -z "$unhealthy" || "$unhealthy" == *'(unhealthy)'* ]] && break
  sleep 5
done
[[ -z "$unhealthy" ]] || fail "Saglikli olmayan konteyner: $unhealthy"

# Saglik uclari: hazirlik, senkronizasyon ve bildirim. Yalnizca durum alani okunur.
for ep in ready sync notifications; do
  for i in $(seq 1 12); do
    ep_status=$(curl -s --max-time 10 "$BASE_URL/health/$ep" | grep -o '"status":"[A-Za-z]*"' | head -1 | cut -d'"' -f4 || true)
    [[ "$ep_status" == 'Healthy' ]] && break
    sleep 5
  done
  [[ "$ep_status" == 'Healthy' ]] || fail "/health/$ep saglikli degil (durum: ${ep_status:-yok})"
done

# Son migration depodakiyle ayni.
db_migration=$(ssh "$SERVER" "cd $APP_DIR/docker && set -a && . $SECRETS_FILE && set +a \
  && docker exec dsg-hrms-uat-postgres psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -tAc \
     'SELECT max(migration_id) FROM public.__ef_migrations_history'")
[[ -n "$REPO_MIGRATION" && "$db_migration" == "$REPO_MIGRATION" ]] \
  || fail "Son migration farkli (depo: ${REPO_MIGRATION:-yok}, veritabani: ${db_migration:-yok})"

# Disariya acik portlar yalnizca 22, 80, 443 (TCP ve UDP; runbook §6).
open_ports=$(ssh "$SERVER" "ss -ltnupH" | awk '{print $5}' \
  | grep -vE '^(127\.|\[::1\]|[^ ]*%lo:)' | sed -E 's/.*:([0-9]+)$/\1/' | sort -un | tr '\n' ' ')
# HRMS_A6_EXTRA_PORTS: yalnizca yerel kip sinamasi icin (#493); CI calisticisinda DHCP istemcisi
# (UDP 68) aciktir. Sunucuda tanimlanmaz; varsayilan liste degismez.
allowed_ports=" 22 80 443 ${HRMS_A6_EXTRA_PORTS:-} "
for port in $open_ports; do
  [[ "$allowed_ports" == *" $port "* ]] || fail "Disariya acik beklenmeyen port: $port (acik: $open_ports)"
done

# API gunlugunde hata yok. Ileti icerigi yazdirilmaz, yalnizca sayilir.
if [[ -z "$SINCE" ]]; then
  SINCE=$(ssh "$SERVER" "docker inspect --format '{{.State.StartedAt}}' dsg-hrms-uat-api")
fi
log_errors=$(ssh "$SERVER" "docker logs --since $SINCE dsg-hrms-uat-api 2>&1 | grep -cE '\"Level\":\"(Error|Fatal)\"' || true")
[[ "${log_errors:-0}" -eq 0 ]] || fail "API gunlugunde $log_errors hata kaydi var (docker logs --since $SINCE dsg-hrms-uat-api)"

# Calisan izin listesi ortam dosyasiyla ayni mi? (#423, #477) "docker restart" ortam degisikligini
# uygulamaz; 07.12.2026'da kabul katilimcilari listede gorunmedi. Karsilastirma, uygulamanin
# GERCEKTEN okudugu listeyle yapilir: /health/notifications kipini, alici sayisini ve ozetini
# yayimlar (AllowListHealthCheck). Dosyadaki deger tirnak icindedir, Compose tirnagi atar; bu
# yuzden ozet uygulamadaki normallestirmeyle uretilir: tirnak, CR ve bosluk ayiklanir, kucuk
# harfe cevrilir, siralanip tekillestirilir, her oge satir sonuyla (NotificationOptions.ComputeDigest).
# Yalnizca kip, sayi ve ozet yazilir; adres ve telefon yazilmaz.
file_allow=$(ssh "$SERVER" "bash -s" <<ALLOW
set -euo pipefail
export LC_ALL=C
norm() { tr ',' '\n' | tr -d '"\047\r ' | tr '[:upper:]' '[:lower:]' | grep -v '^\$' | sort -u || true; }
m=\$(grep '^NOTIFICATIONS_DELIVERY_MODE=' $SECRETS_FILE | cut -d= -f2- | tr -d '"\047\r ' || true)
f=\$(grep '^NOTIFICATIONS_ALLOWED_RECIPIENTS=' $SECRETS_FILE | cut -d= -f2- | norm)
n=\$(grep -c . <<<"\$f" || true)
d=-; if [ "\$n" -gt 0 ]; then d=\$(printf '%s\n' "\$f" | sha256sum | cut -c1-12); fi
echo "\${m:-LogOnly} \$n \$d"
ALLOW
)
notifications=$(curl -s --retry 5 --retry-delay 5 --retry-all-errors --max-time 60 "$BASE_URL/health/notifications" || true)
app_allow_json=$(grep -oE '"name":"allow-list"[^}]*"data":\{[^}]*\}' <<<"$notifications" || true)
if [[ -z "$app_allow_json" ]]; then
  # Geri donuste kurulan surum bu veriyi yayimlamayabilir (#477 oncesi). O zaman kapsayicinin
  # ortami ayni normallestirmeyle ozetlenir; "restart" ayrismasini bu da yakalar.
  app_allow=$(ssh "$SERVER" "bash -s" <<ALLOW
set -euo pipefail
export LC_ALL=C
norm() { tr ',' '\n' | tr -d '"\047\r ' | tr '[:upper:]' '[:lower:]' | grep -v '^\$' | sort -u || true; }
m=\$(docker exec dsg-hrms-uat-api printenv Notifications__DeliveryMode 2>/dev/null || true)
c=\$(docker exec dsg-hrms-uat-api printenv Notifications__AllowedRecipients 2>/dev/null | norm)
n=\$(grep -c . <<<"\$c" || true)
d=-; if [ "\$n" -gt 0 ]; then d=\$(printf '%s\n' "\$c" | sha256sum | cut -c1-12); fi
echo "\${m:-LogOnly} \$n \$d"
ALLOW
)
  note 'Saglik ucu izin listesi verisi yayimlamiyor (#477 oncesi surum); kapsayici ortami karsilastirildi.'
  app_mode=$(cut -d' ' -f1 <<<"$app_allow"); app_count=$(cut -d' ' -f2 <<<"$app_allow")
else
  app_mode=$(grep -oE '"mode":"[A-Za-z]+"' <<<"$app_allow_json" | cut -d'"' -f4 || true)
  app_count=$(grep -oE '"count":[0-9]+' <<<"$app_allow_json" | cut -d: -f2 || true)
  app_digest=$(grep -oE '"digest":"[0-9a-f]+"' <<<"$app_allow_json" | cut -d'"' -f4 || true)
  app_allow="$app_mode $app_count ${app_digest:--}"
fi
# LogOnly ve Send kiplerinde liste kullanilmaz; yalnizca kip karsilastirilir.
if [[ "$app_mode" != 'AllowList' ]]; then
  file_allow="$(cut -d' ' -f1 <<<"$file_allow") 0 -"; app_allow="$app_mode 0 -"
fi
[[ "$file_allow" == "$app_allow" ]] \
  || fail "Calisan izin listesi ortam dosyasindan farkli (kip/sayi/ozet dosya: $file_allow; uygulama: $app_allow). Kapsayici 'up -d' ile yeniden olusturulmali, 'restart' ortami okumaz (runbook §10.2, #477)."
if [[ "$app_mode" == 'AllowList' ]]; then allow_count="$app_count"; else allow_count="yok ($app_mode)"; fi

# Bekleyen yeniden baslatma (#490, D-14): guvenlik guncellemeleri yeniden baslatmadan etkin olmaz.
reboot_age=$(ssh "$SERVER" "if [ -f /var/run/reboot-required ]; then echo \$(( (\$(date +%s) - \$(stat -c %Y /var/run/reboot-required)) / 86400 )); fi")
REBOOT_NOTE=''
if [[ -n "$reboot_age" ]]; then
  [[ "$reboot_age" -le "$MAX_REBOOT_DAYS" ]] \
    || fail "Sunucu $reboot_age gundur yeniden baslatma bekliyor (en cok $MAX_REBOOT_DAYS gun). Mesai disinda yeniden baslatin (runbook §6)."
  REBOOT_NOTE=", yeniden başlatma bekliyor ($reboot_age gün)"
fi

disk_used=$(ssh "$SERVER" "df --output=pcent / | tail -1 | tr -dc 0-9")

A6_RESULT="A6 ✓ sağlık 3/3, migration \`${REPO_MIGRATION%%_*}\`, port $(tr ' ' '/' <<<"${open_ports% }"), sır dizini, günlük 0 hata, izin listesi $allow_count${CERT_NOTE}${REBOOT_NOTE}, disk %${disk_used}"

if [[ -n "$RECORD_EVENT" ]]; then
  info 'Dogrulama kaydediliyor'
  VERIFIED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  # Sunucudaki kayit; surum sutunu "(dogrulama)" ile ayrilir. Onceki surum hesabi (deploy-uat.sh
  # imaj saklama) commit'e bakar; ayni commit'li dogrulama satiri onu degistirmez.
  ssh "$SERVER" "printf '%s\t%s\t%s\t%s\t%s\n' '$VERIFIED_AT' '${VERSION:-bilinmiyor} (doğrulama)' '$COMMIT' '$DEPLOYER' 'A6 ok' >> $APP_DIR/deployments.log"
  RECORD=docs/33061/TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md
  printf '| %s | %s | `%s` | %s | %s |\n' "$VERIFIED_AT" "${VERSION:-bilinmiyor} (doğrulama)" "${COMMIT:0:7}" "$DEPLOYER" "$RECORD_EVENT; kurulum yok; $A6_RESULT" >> "$RECORD"
  note "$RECORD dosyasina satir eklendi; PR ile commit edin."
fi

echo "$A6_RESULT"
