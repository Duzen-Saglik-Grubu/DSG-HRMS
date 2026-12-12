#!/usr/bin/env bash
#
# Bir yuk senaryosunu calistirir (KPO-PERS-1, 2, 5). Yigin once up.sh ile kurulur.
#
# Kullanim: bash tools/load-test/run.sh <list|card|blood-group> [sure_sn]
#   list         KPO-PERS-1, SYG-PERS-076: liste sayfasi (24 kart) ve fotograflari
#   card         KPO-PERS-2, SYG-PERS-077: kisi karti ve fotografi
#   blood-group  KPO-PERS-5, SYG-PERS-079: kan grubu suzgecli liste
# sure_sn vars. 600 (10 dakika; AN-15). Cikti tek satir JSON: olcum sayisi, hatali, p50-p99 (ms),
# saniyede sayfa. Sunucu yuku olcumun basinda ve sonunda yazilir (/proc/loadavg).

set -euo pipefail
# shellcheck source=tools/load-test/lib.sh
. "$(dirname "$0")/lib.sh"
load_env

case "${1:-}" in
  list | card | blood-group) ;;
  *) echo 'Kullanim: bash tools/load-test/run.sh <list|card|blood-group> [sure_sn]' >&2; exit 2 ;;
esac

load() { cut -d' ' -f1-3 /proc/loadavg 2> /dev/null || echo '-'; }
echo "baslangic: $(date -u +%FT%TZ), yuk (1/5/15 dk): $(load)"
run_node tools/load-test/personnel-load.mjs "$@"
echo "bitis: $(date -u +%FT%TZ), yuk (1/5/15 dk): $(load)"
