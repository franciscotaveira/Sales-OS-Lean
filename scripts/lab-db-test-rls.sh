#!/usr/bin/env sh
set -eu

compose_args="-p sales-os-lean-lab -f docker-compose.lab.yml"

docker compose $compose_args exec -T postgres psql \
  -v ON_ERROR_STOP=1 \
  -U lean \
  -d sales_os_lean \
  -f /tests/rls-isolation.sql
