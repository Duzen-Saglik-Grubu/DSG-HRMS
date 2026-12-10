#!/usr/bin/env bash
#
# UAT dagitimi (TEC.10).
#
# Kullanim (depo kokunde):
#   ./docker/deploy-uat.sh [sunucu]
#
# Ne yapar:
#   1. Dagitilacak commit'i belirler; temiz, GitHub'a gonderilmis ve CI'i basarili olmasini sart
#      kosar (#434)
#   2. Kaynagi bu commit'ten (git archive) sunucuya aktarir
#   3. Imajlari sunucuda derler; "uat" ve surum etiketiyle, commit'i etikete yazarak isaretler
#   4. Veritabanini baslatir; sema degisecekse once kopya alir (geri donus icin, #394);
#      semayi idempotent betikle, sonra uygulamanin calisma rolunu uygular (#244, B-01)
#   5. Yigini baslatir ve DOGRULAR (docker/verify-uat.sh, A6; #490); calisan imajin commit'i dagitilanla ayni olmali,
#      uygulama sahip olmayan calisma roluyle baglanmis olmali
#   6. Saklama kurali disindaki imajlari ve fazla derleme onbellegini siler (#450)
#   7. Dagitimi sunucudaki kayda ve depodaki dagitim kaydina yazar (TEC.10, #125)
#
# Bos alan esiginin altinda (MIN_FREE_GB) kurulum aktarimdan once durur (#450).
#
# Belirli bir surumu kurmak icin once o etikete gecin:
#   git checkout v0.2.0-rc.1 && ./docker/deploy-uat.sh
#
# Ne YAPMAZ:
#   - Sir uretmez/degistirmez. ".env.uat" sunucuda bir kez olusturulur ve
#     dokunulmaz (KR-038). Ayrinti: docs/33061/TEC.10-gecis/uat-ortami-kurulum-runbook.md
#
# Sir dosyasinin yeri: "<dizin>/secrets/.env.uat" - KAYNAK AGACININ DISINDA.
#
# Neden disarida? Aktarim adimi "<dizin>/docker" dizinini silip yeniden olusturur.
# Dosya orada dururken her dagitim, ihtiyac duydugu sirri KENDI ELIYLE siliyordu;
# yigin "couldn't find env file" ile ayaga kalkmiyordu. Bir sir, dagitimin sildigi
# agacin icinde yasamamalidir.

set -euo pipefail

SERVER="${1:-root@192.168.3.202}"
APP_DIR="/opt/dsg-hrms"
SECRETS_FILE="/opt/dsg-hrms/secrets/.env.uat"
DOMAIN="insankaynaklaritest.duzen.com.tr"

info() { printf '\n\033[1;34m==> %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31mHATA: %s\033[0m\n' "$1" >&2; exit 1; }

[[ -f docker/compose.uat.yml ]] || fail 'Bu betik depo kokunden calistirilmalidir.'

info 'Dagitilacak surum belirleniyor'
# Kurulan sey bir commit olmalidir: aksi hâlde "UAT'de ne calisiyor?" sorusunun
# cevabi yoktur ve kabul formu bir surume atif yapamaz (TEC.10, MAN.5).
# Denetim, sunucuya giden ve sema betigini ureten yollarla sinirlidir; belgelerdeki
# degisiklik (orn. commit edilmemis dagitim kaydi satiri) dagitimi engellemez.
git diff --quiet HEAD -- src docker global.json assets \
  || fail 'Calisma kopyasinda commit edilmemis degisiklik var. Dagitim yalnizca commit edilmis koddan yapilir.'
COMMIT=$(git rev-parse HEAD)
[[ -n "$(git branch -r --contains "$COMMIT" 2>/dev/null)" ]] \
  || fail "$COMMIT GitHub'da yok. Once gonderin (push); dagitilan her surum depoda izlenebilir olmalidir."
# Dagitilan commit main'in atasi olmali (#391, YB-04): 21.10-09.11.2026 arasinda UAT'de PR #258'in
# dal commit'i (e488898) calisti; kodu birlesen commit'le ayniydi ama kayit main'de olmayan bir
# commit'i gosteriyordu. Dal commit'i yalnizca bilerek kurulur ve kayda "(dal)" olarak gecer.
git fetch -q origin main || fail "origin/main alinamadi; main atasi denetimi yapilamaz."
BRANCH_NOTE=''
if ! git merge-base --is-ancestor "$COMMIT" origin/main; then
  [[ "${ALLOW_NON_MAIN:-}" == '1' ]] \
    || fail "$COMMIT main'in atasi degil. Once PR'i birlestirip main'den kurun. Dal commit'i bilerek kurulacaksa: ALLOW_NON_MAIN=1 ./docker/deploy-uat.sh"
  BRANCH_NOTE=' (dal)'
  echo '  Uyari: main disi commit kuruluyor (ALLOW_NON_MAIN=1); kayda "(dal)" olarak yazilacak.'
fi
# Kurulan commit'in CI calismasi basariyla bitmis olmali (#434, KR-150): 17.11.2026'da 1eaee8f,
# main CI'i uc dakika once kirmiziya donmusken UAT'ye kuruldu; betik CI sonucuna bakmiyordu.
# CI'i kirmizi commit yalnizca bilerek kurulur ve kayda "(CI başarısız)" olarak gecer.
command -v gh >/dev/null || fail "gh bulunamadi; kurulacak commit'in CI sonucu denetlenemez."
CI_STATE=$(gh run list --workflow ci.yml --commit "$COMMIT" --limit 1 --json status,conclusion \
  -q '.[0] | "\(.status) \(.conclusion)"') || fail 'CI sonucu alinamadi (gh auth status).'
if [[ "$CI_STATE" != 'completed success' ]]; then
  [[ "${ALLOW_FAILED_CI:-}" == '1' ]] \
    || fail "$COMMIT icin CI basarili degil (${CI_STATE:-calisma yok}). Bitmesini bekleyin ya da once main'i yesile dondurun. Bilerek kurulacaksa: ALLOW_FAILED_CI=1 ./docker/deploy-uat.sh"
  BRANCH_NOTE+=' (CI başarısız)'
  echo "  Uyari: CI'i basarili olmayan commit kuruluyor (ALLOW_FAILED_CI=1, $CI_STATE); kayda \"(CI başarısız)\" olarak yazilacak."
fi
echo "  CI: ${CI_STATE}"
# Etiketli commit'te etiketin kendisi (v0.2.0-rc.1), degilse en yakin etiket + uzaklik + kisa SHA.
VERSION=$(git describe --tags --always)
# Dagitan (#451): HRMS_DEPLOYER verilmisse o, yoksa git kullanici adi. Ayni deger hem sunucudaki
# deployments.log'a hem depodaki kayda yazilir; depodaki satir elle duzeltilmez (runbook §3.5).
#   HRMS_DEPLOYER="Claude (Doğuş Uçanok onayıyla)" ./docker/deploy-uat.sh
DEPLOYER="${HRMS_DEPLOYER:-$(git config user.name || echo bilinmiyor)}"
# Deger sunucuya tek tirnak icinde, depoya tablo hucresi olarak yazilir; tirnak, | ve sekme kaydi bozar.
if [[ "$DEPLOYER" == *"'"* || "$DEPLOYER" == *'|'* || "$DEPLOYER" == *$'\t'* ]]; then
  fail "Dagitan adinda tek tirnak, | veya sekme olamaz: $DEPLOYER"
fi
echo "  Surum: $VERSION  Commit: $COMMIT  Dagitan: $DEPLOYER"
git describe --tags --exact-match >/dev/null 2>&1 \
  || echo '  Uyari: commit etiketli degil. Kabul oturumu yalnizca etiketli surumle yapilir.'

info 'Ortam dosyasi kontrol ediliyor'
# Sir uretimi dagitimin isi degildir; yoksa kurulum adimlari uygulanmalidir.
ssh "$SERVER" "test -f $SECRETS_FILE" \
  || fail "Sunucuda $SECRETS_FILE yok. Runbook §2.2'yi uygulayin."
# Calisma rolunun parolasi (#244, B-01). Yoksa yigin baslamaz; once runbook §2.2.1.
ssh "$SERVER" "grep -q '^HRMS_APP_DB_PASSWORD=' $SECRETS_FILE" \
  || fail "$SECRETS_FILE icinde HRMS_APP_DB_PASSWORD yok. Runbook §2.2.1'i uygulayin."
# Sir dizininde .env.uat'tan baska dosya olmamali (A6; #391, D-09). 13.10'da (#207) ve 03.11'de
# (A-01) kayit disi bir sir kopyasi bulundu; ikisi de elle denetimde, gunler sonra goruldu.
# Yalnizca dosya ADLARI yazilir, icerik okunmaz.
extra_secrets=$(ssh "$SERVER" "ls -A $(dirname "$SECRETS_FILE") | grep -vx '.env.uat' || true")
[[ -z "$extra_secrets" ]] \
  || fail "Sir dizininde .env.uat disinda dosya var: $(tr '\n' ' ' <<<"$extra_secrets"). Kayit disi sir kopyasidir; silin ya da gerekcesini bilgi kayit defterine yazin (runbook §2.2)."
# Veritabani kopyasi en gec 7 gun tutulur (KR-144, BK-13): gercek kisisel veridir. Suresi
# gecmis kopya varsa kurulum durur; kopya dogrulamadan sonra silinmemis demektir.
expired_dumps=$(ssh "$SERVER" "find $APP_DIR -maxdepth 1 -name 'yedek-*.sql.gz' -mtime +6 -printf '%f '" || true)
[[ -z "$expired_dumps" ]] \
  || fail "7 gunu gecmis veritabani kopyasi var: $expired_dumps. Kurulum dogrulandiysa silin: ssh $SERVER 'rm $APP_DIR/yedek-*.sql.gz' (KR-144, runbook §3.6)."
# Bos alan (#450). Derleme onbellegi ve eski imajlar hic temizlenmiyordu; disk 6 gunde %50'den
# %72'ye cikti (18.11.2026 konfigurasyon denetimi D-21). Backend derlemesi birkac GB ara katman
# ve yaklasik 2 GB imaj birakir; disk dolarsa PostgreSQL yazamaz ve UAT durur. Esigin altinda
# kurulum, sunucuya hicbir sey yazmadan durur.
MIN_FREE_GB=15
free_gb=$(ssh "$SERVER" "df -BG --output=avail / | tail -1 | tr -dc 0-9")
[[ "${free_gb:-0}" -ge "$MIN_FREE_GB" ]] \
  || fail "Sunucuda bos alan ${free_gb:-?} GB; kurulum icin en az $MIN_FREE_GB GB gerekir. Saklama kurali disindaki imajlari ve derleme onbellegini temizleyin (runbook §3.7)."

info 'Kaynak aktariliyor'
# git archive: yalnizca commit'teki dosyalar gider. Calisma kopyasindaki yerel
# dosyalar (appsettings.Local.json, .env gibi .gitignore'dakiler) sunucuya ULASMAZ.
# tools/load-test: KPO olcumu kurulan commit'in betikleriyle yapilir (#446; README §3.1).
git archive --format=tar.gz "$COMMIT" src docker global.json assets tools/load-test \
  | ssh "$SERVER" "rm -rf $APP_DIR/src $APP_DIR/docker $APP_DIR/tools && mkdir -p $APP_DIR && tar xzf - -C $APP_DIR"

info 'Sema betigi uretiliyor'
# --context: projede ikinci bir baglam (LogoDbContext) vardir; LOGO semasi
# HRMS tarafindan YONETILMEZ, yalnizca okunur.
dotnet ef migrations script --idempotent \
  --context HrmsDbContext \
  --project src/backend/Dsg.Hrms.Infrastructure \
  --startup-project src/backend/Dsg.Hrms.Api \
  --output /tmp/dsg-sema.sql

ssh "$SERVER" "cat > $APP_DIR/sema.sql" < /tmp/dsg-sema.sql

info 'Imajlar derleniyor (backend 10-20 dk surebilir)'
ssh "$SERVER" "cd $APP_DIR \
  && docker build -f src/backend/Dsg.Hrms.Api/Dockerfile -t dsg-hrms-api:uat -t dsg-hrms-api:$VERSION \
       --label org.opencontainers.image.revision=$COMMIT --label org.opencontainers.image.version=$VERSION src/backend \
  && docker build -t dsg-hrms-web:uat -t dsg-hrms-web:$VERSION \
       --label org.opencontainers.image.revision=$COMMIT --label org.opencontainers.image.version=$VERSION src/frontend/dsg-hrms-web"

info 'Veritabani baslatiliyor'
# Once yalnizca veritabani: sema ve calisma rolu hazir olmadan uygulama baslamaz.
ssh "$SERVER" "cd $APP_DIR/docker && docker compose -f compose.uat.yml --env-file $SECRETS_FILE up -d --wait postgres"

info 'Kurulum oncesi kopya'
# Sema degisecekse (bekleyen migration varsa) kurulumdan ONCE kopya alinir (#394, KR-144). Geri
# donus bu kopyadan yapilir (rollback-uat.sh --veritabani); migration'larin Down yolu kullanilmaz.
# Kopya gizli bilgidir (BK-13): 600 izinli, kaynak agacinin disinda; dogrulamadan sonra silinir.
REPO_MIGRATION=$(git ls-tree --name-only "$COMMIT" src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/ \
  | xargs -n1 basename | grep -E '^[0-9]{14}_.*\.cs$' | grep -v '\.Designer\.cs$' | sort | tail -1 | sed 's/\.cs$//')
db_before=$(ssh "$SERVER" "set -a && . $SECRETS_FILE && set +a \
  && docker exec dsg-hrms-uat-postgres psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -tAc \
     'SELECT max(migration_id) FROM public.__ef_migrations_history' 2>/dev/null" || true)
PRE_DUMP=''
if [[ -n "$db_before" && "$db_before" != "$REPO_MIGRATION" ]]; then
  prev_version=$(ssh "$SERVER" "cut -d' ' -f1 $APP_DIR/VERSION 2>/dev/null || echo bilinmiyor")
  PRE_DUMP="$APP_DIR/yedek-$(date -u +%Y%m%dT%H%M%SZ)-${prev_version}.sql.gz"
  ssh "$SERVER" "set -a && . $SECRETS_FILE && set +a && umask 077 \
    && docker exec dsg-hrms-uat-postgres pg_dump -U \"\$POSTGRES_USER\" \"\$POSTGRES_DB\" | gzip > $PRE_DUMP \
    && test -s $PRE_DUMP"
  echo "  Sema degisiyor ($db_before -> $REPO_MIGRATION); kopya: $PRE_DUMP"
else
  echo "  Bekleyen migration yok; kopya gerekmiyor."
fi
old_dumps=$(ssh "$SERVER" "ls $APP_DIR/yedek-*.sql.gz 2>/dev/null | grep -vx '$PRE_DUMP' || true")
[[ -z "$old_dumps" ]] || echo "  Uyari: onceki kurulumlardan kalan kopya(lar) var; dogrulandiysa silin (BK-13): $(tr '\n' ' ' <<<"$old_dumps")"

info 'Sema uygulaniyor'
# Veritabaninin hazir olmasi beklenir; aksi hâlde ilk dagitimda yaris olusur.
ssh "$SERVER" "cd $APP_DIR/docker && set -a && . $SECRETS_FILE && set +a \
  && for i in \$(seq 1 30); do docker exec dsg-hrms-uat-postgres pg_isready -U \"\$POSTGRES_USER\" -q && break; sleep 2; done \
  && docker exec -i dsg-hrms-uat-postgres psql -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" -v ON_ERROR_STOP=1 < $APP_DIR/sema.sql > /dev/null \
  && echo 'sema uygulandi'"

info 'Uygulama rolu uygulaniyor'
# Sema'dan SONRA: betik var olan semalarin tablolarina yetki verir (#244, B-01; KR-118).
ssh "$SERVER" "cd $APP_DIR/docker && set -a && . $SECRETS_FILE && set +a \
  && bash postgres/apply-app-role.sh dsg-hrms-uat-postgres"

info 'Yigin baslatiliyor'
# A6'daki gunluk denetimi bu andan sonraki kayitlara bakar.
STACK_STARTED=$(date -u +%Y-%m-%dT%H:%M:%SZ)
ssh "$SERVER" "cd $APP_DIR/docker && docker compose -f compose.uat.yml --env-file $SECRETS_FILE up -d"

info 'Dogrulaniyor (A6)'
# Dogrulama ve surum kontrol listesi A6 (KR-110) ayri komuttadir: docker/verify-uat.sh (#490).
# Ayni komut kurulum disi elle islemlerden sonra da calistirilir; boylece iki yol ayrismaz.
# Her kurulumda calisir, etiketsiz kurulum da dahil (#391). Calisan imajin commit'i dagitilanla
# ayni olmali; gunluk denetimi yigin basladiktan sonraki kayitlara bakar. Herhangi bir kontrol
# duserse komut 1 ile biter ve set -e kurulumu kayit yazmadan durdurur.
A6_RESULT=$(./docker/verify-uat.sh --commit "$COMMIT" --since "$STACK_STARTED" "$SERVER")

info 'Eski imajlar ve derleme onbellegi temizleniyor (#450)'
# Imaj saklama kurali (runbook §3.7, KO-20). Tutulanlar:
#   - calisan surum (bu commit);
#   - geri donus icin onceki surum: sunucu kaydinda bu commit'ten farkli son satir (KR-144);
#   - son baseline: commit'ten onceki, rc olmayan son etiket (ornegin v0.2.0).
# Gerisi silinir. Imaj, commit'i OCI etiketinden taninir; etiketsiz imaja dokunulmaz. Derleme
# onbellegi en cok 10 GB tutulur, en eski kayitlar once gider. Bu adim kurulumu durdurmaz:
# temizlik basarisizsa uyari yazilir, bir sonraki kurulumun bos alan esigi yine korur.
prev_commit=$(ssh "$SERVER" "cat $APP_DIR/deployments.log 2>/dev/null || true" \
  | awk -F'\t' -v c="${COMMIT:0:7}" 'substr($3, 1, 7) != c { p = substr($3, 1, 7) } END { print p }')
baseline_tag=$(git describe --tags --abbrev=0 --exclude '*-rc*' "$COMMIT" 2>/dev/null || true)
baseline_commit=''
if [[ -n "$baseline_tag" ]]; then baseline_commit=$(git rev-parse --short=7 "$baseline_tag^{commit}"); fi
KEEP_COMMITS="${COMMIT:0:7} $prev_commit $baseline_commit"
echo "  Tutulan commit'ler: $KEEP_COMMITS (calisan, onceki, baseline ${baseline_tag:-yok})"
ssh "$SERVER" "bash -s -- $KEEP_COMMITS" <<'CLEANUP' || echo '  UYARI: temizlik tamamlanamadi; runbook §3.7 ile elle temizleyin.'
set -u
keep=" $* "
for img in $(docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^dsg-hrms-(api|web):' | grep -v ':uat$'); do
  rev=$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$img" | cut -c1-7)
  [ -n "$rev" ] || continue
  case "$keep" in
    *" $rev "*) ;;
    *) docker rmi "$img" >/dev/null && echo "  silindi: $img" ;;
  esac
done
docker image prune -f >/dev/null
docker builder prune -af --reserved-space 10GB >/dev/null
CLEANUP
# Disk dolulugu temizlikten SONRA olculur (#450). verify-uat.sh ozeti temizlik oncesi degeri
# tasir; ozette disk her zaman son alandir ve bu degerle degistirilir.
disk_used=$(ssh "$SERVER" "df --output=pcent / | tail -1 | tr -dc 0-9")
A6_RESULT="${A6_RESULT%, disk %*}, disk %${disk_used}"
# Kurulum oncesi kopya alindiysa kayitta gorunur; dogrulamadan sonra silinir (BK-13).
[[ -n "$PRE_DUMP" ]] && A6_RESULT="$A6_RESULT; kurulum öncesi kopya \`$(basename "$PRE_DUMP")\`"
echo "  $A6_RESULT"

info 'Dagitim kaydediliyor'
DEPLOYED_AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
# Sunucudaki kayit: sunucuya bakan herkes ne zaman neyin kuruldugunu gorur.
ssh "$SERVER" "printf '%s\t%s\t%s\t%s\t%s\n' '$DEPLOYED_AT' '$VERSION$BRANCH_NOTE' '$COMMIT' '$DEPLOYER' 'A6 ok' >> $APP_DIR/deployments.log \
  && printf '%s %s\n' '$VERSION' '$COMMIT' > $APP_DIR/VERSION"
# Depodaki kayit: PR ile commit edilir; boylece dagitim gecmisi kalici kanittir.
RECORD=docs/33061/TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md
printf '| %s | %s | `%s` | %s | %s |\n' "$DEPLOYED_AT" "$VERSION$BRANCH_NOTE" "${COMMIT:0:7}" "$DEPLOYER" "$A6_RESULT" >> "$RECORD"
echo "  $RECORD dosyasina satir eklendi; PR ile commit edin."

printf '\n\033[1;32mDagitim tamam.\033[0m %s (%s)\n' "$DOMAIN" "$VERSION"
ssh "$SERVER" 'docker ps --format "  {{.Names}}\t{{.Status}}"'
