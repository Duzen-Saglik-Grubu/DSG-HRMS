#!/usr/bin/env bash
#
# Yuk yiginini, birimlerini ve is klasorunu siler. Yigin atilabilirdir; icinde gercek veri yoktur.
#
# "-v" sarttir (#391, D-15): PostgreSQL imaji kendi VOLUME'unu tanimlar ve her kurulumda ANONIM
# bir birim olusur. 10.11.2026 olcumunden sonra temizlik proje etiketiyle yapildigi icin bu birim
# UAT sunucusunda kaldi (T1 denetimi A-05). Komut, env-example-check.mjs'nin satiri gorebilmesi
# icin acik yazilir.

set -euo pipefail
cd "$(dirname "$0")/../.."
WORK="${LOAD_WORK:-${TMPDIR:-/tmp}/dsg-hrms-yuk}"

E2E_CODE_HASH_KEY=x E2E_JWT_SIGNING_KEY=x E2E_PARAMETER_PROTECTION_KEY=x E2E_PERSONAL_DATA_KEY=x LOAD_IMAGE_TAG=x \
  docker compose -p dsg-hrms-yuk -f docker/compose.e2e.yml -f tools/load-test/compose.override.yml down -v --remove-orphans
rm -rf "$WORK"

left=$(docker ps -aq --filter label=com.docker.compose.project=dsg-hrms-yuk | wc -l)
echo "Kalan yuk kapsayicisi: $left; is klasoru silindi."
echo 'Gecici imajlar istenirse: docker image rm node:24-alpine axllent/mailpit:v1.27'
