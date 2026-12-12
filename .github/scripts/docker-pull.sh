#!/usr/bin/env bash
#
# Konteyner imajlarini yeniden denemeli ceker (#513).
#
# 11.12.2026'da Docker Hub'in kimlik dogrulama servisi (auth.docker.io) 500/504 dondurdu;
# main'in CI'inda uctan uca testler (postgres:17-alpine) ve konteyner taramasi
# (aquasec/trivy) imaji cekemeden dustu. Kodla ilgisi yoktu; servis duzelince yeniden
# calistirmada gecti. "docker pull", "docker build" ve "docker compose up" imaji ilk hatada
# birakir; yeniden denemez. #455'teki apt kesintisiyle ayni sinif.
#
# Is, imaji kullanan adimdan ONCE bu betikle imajlari ceker; sonraki adimlar yerel kopyayi
# kullanir (docker build, compose ve Testcontainers yerelde olan imaji yeniden cekmez).
# Uzun bir kesintiyi yeniden deneme de asamaz; o zaman is yeniden calistirilir.
# Kural ADR-0011 §6 A43'te denetlenir (docker-pull-check.mjs).
#
# Kullanim:
#   docker-pull.sh [--dockerfile DOSYA]... [--compose DOSYA]... [--testcontainers DIZIN]... [IMAJ]...
#
#   --dockerfile      Dosyadaki FROM imajlari (asama adlari haric)
#   --compose         Derlenmeyen (build: tanimsiz) servislerin imajlari
#   --testcontainers  C# testlerinde Builder("imaj") ile verilen Docker Hub imajlari
#   --list            Cekmeden yalnizca listeyi yazar
#
# Ortam: DOCKER_PULL_ATTEMPTS (varsayilan 5), DOCKER_PULL_DELAY (ilk bekleme sn, varsayilan 15;
# her denemede iki katina cikar).

set -euo pipefail

attempts="${DOCKER_PULL_ATTEMPTS:-5}"
first_delay="${DOCKER_PULL_DELAY:-15}"
list_only=0
images=()

from_dockerfile() {
  # "FROM [--platform=..] imaj [AS ad]"; onceki asamaya atif (FROM build) imaj degildir.
  awk '
    toupper($1) == "FROM" {
      i = 2
      while ($i ~ /^--/) i++
      img = $i
      if (toupper($(i + 1)) == "AS") stages[tolower($(i + 2))] = 1
      if (!(tolower(img) in stages) && img != "scratch") print img
    }' "$1"
}

from_compose() {
  # Satir tabanli: "docker compose config" zorunlu ortam degiskenleri olmadan calismaz.
  # services altindaki her servisin (2 bosluk girinti) 4 bosluk girintili image ve build anahtarlari.
  # Degiskenli imaj (${API_IMAGE:-dsg-hrms-api:uat}) betigin yerelde derledigi imajdir; cekilmez.
  awk '
    /^[^ #]/ { in_services = ($0 ~ /^services:/); next }
    !in_services { next }
    /^  [A-Za-z0-9_.-]+:/ { if (svc != "" && img != "" && !build) print img; svc = $1; img = ""; build = 0; next }
    /^    image:/ { img = $2; gsub(/["\x27]/, "", img); if (img ~ /\$\{/) img = "" }
    /^    build:/ { build = 1 }
    END { if (svc != "" && img != "" && !build) print img }' "$1"
}

from_testcontainers() {
  # Yalnizca Docker Hub imajlari: ilk bolumunde nokta olan (mcr.microsoft.com/...) baska
  # kayit defteridir; #513'teki kesinti Docker Hub'daydi ve MSSQL imaji 1,5 GB'tir.
  grep -rhoE 'Builder\("[^"]+"\)' --include='*.cs' "$1" \
    | sed -E 's/^Builder\("([^"]+)"\)$/\1/' \
    | awk -F/ 'NF == 1 || $1 !~ /\./'
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dockerfile) mapfile -t -O "${#images[@]}" images < <(from_dockerfile "$2"); shift 2 ;;
    --compose) mapfile -t -O "${#images[@]}" images < <(from_compose "$2"); shift 2 ;;
    --testcontainers) mapfile -t -O "${#images[@]}" images < <(from_testcontainers "$2"); shift 2 ;;
    --list) list_only=1; shift ;;
    -*) echo "Bilinmeyen secenek: $1" >&2; exit 2 ;;
    *) [ -n "$1" ] && images+=("$1"); shift ;;
  esac
done

if [ "${#images[@]}" -eq 0 ]; then
  echo 'Cekilecek imaj bulunamadi; secenekleri ve dosya yollarini denetleyin.' >&2
  exit 2
fi

mapfile -t unique < <(printf '%s\n' "${images[@]}" | awk 'NF && !seen[$0]++')

if [ "$list_only" -eq 1 ]; then
  printf '%s\n' "${unique[@]}"
  exit 0
fi

for image in "${unique[@]}"; do
  delay="$first_delay"
  for try in $(seq 1 "$attempts"); do
    if docker pull --quiet "$image" > /dev/null; then
      echo "cekildi: $image (deneme $try)"
      break
    fi
    if [ "$try" -eq "$attempts" ]; then
      echo "::error::$image $attempts denemede cekilemedi (kayit defteri erisilemiyor olabilir; is yeniden calistirilir, CONTRIBUTING §1.1)" >&2
      exit 1
    fi
    echo "::warning::$image cekilemedi (deneme $try/$attempts); ${delay} sn sonra yeniden" >&2
    sleep "$delay"
    delay=$((delay * 2))
  done
done
