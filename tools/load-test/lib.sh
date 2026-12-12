#!/usr/bin/env bash
# Yuk betiklerinin ortak tanimlari (up.sh, run.sh). Dogrudan calistirilmaz; source edilir.

# Depo koku: betikler her yerden calistirilabilir.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1

# Is klasoru: yigin basina uretilen anahtarlar ve parola (load.env) ile uretilen tohum. Yalnizca
# sahibi okur; down.sh siler.
WORK="${LOAD_WORK:-${TMPDIR:-/tmp}/dsg-hrms-yuk}"

# UAT yigininden ayri proje adi; UAT'nin kapsayicilarina ve birimlerine dokunulmaz.
PROJECT=dsg-hrms-yuk
# up.sh kullanir; down.sh komutu acik yazar (env-example-check satiri gorsun diye).
# shellcheck disable=SC2034
COMPOSE=(docker compose -p "$PROJECT" -f docker/compose.e2e.yml -f tools/load-test/compose.override.yml)

# Node.js sunucuda yoksa (UAT) ayni isi gecici bir kapsayicida yapar; olcum de orada kosar
# (10.11.2026 olcumu boyle yapildi). --network host: yiginin 127.0.0.1 portlarina erisir.
run_node() {
  if command -v node > /dev/null 2>&1; then
    node "$@"
  else
    docker run --rm -i --network host \
      -e KEY -e LOAD_PASSWORD -e BASE -e MAILPIT -e USERS \
      -v "$ROOT:/w:ro" -w /w node:24-alpine node "$@"
  fi
}

load_env() {
  if [ ! -f "$WORK/load.env" ]; then
    echo "Yuk yigini kurulu degil ($WORK/load.env yok); once: bash tools/load-test/up.sh" >&2
    exit 1
  fi
  set -a
  # shellcheck disable=SC1091
  . "$WORK/load.env"
  set +a
}
