#!/usr/bin/env sh
set -eu

compose_args="-p sales-os-lean-lab -f docker-compose.lab.yml"

docker compose $compose_args up -d --wait postgres

docker compose $compose_args exec -T postgres psql \
  -v ON_ERROR_STOP=1 -U lean -d sales_os_lean \
  -c "create table if not exists public._lab_schema_migrations (filename text primary key, applied_at timestamptz not null default now());"

for migration_path in supabase/migrations/*.sql; do
  filename=$(basename "$migration_path")
  applied=$(docker compose $compose_args exec -T postgres psql -U lean -d sales_os_lean -tAc "select exists (select 1 from public._lab_schema_migrations where filename = '$filename')")

  if [ "$applied" = "t" ]; then
    echo "Lab migration already applied: $filename"
    continue
  fi

  if [ "$filename" = "202608270001_lean_multitenant_core.sql" ]; then
    initial_schema_ready=$(docker compose $compose_args exec -T postgres psql -U lean -d sales_os_lean -tAc "select to_regclass('public.organizations') is not null")
    if [ "$initial_schema_ready" = "t" ]; then
      echo "Lab migration stamped from existing schema: $filename"
      docker compose $compose_args exec -T postgres psql -v ON_ERROR_STOP=1 -U lean -d sales_os_lean -c "insert into public._lab_schema_migrations (filename) values ('$filename')"
      continue
    fi
  fi

  docker compose $compose_args exec -T postgres psql \
    -v ON_ERROR_STOP=1 -U lean -d sales_os_lean \
    -f "/migrations/$filename"
  docker compose $compose_args exec -T postgres psql \
    -v ON_ERROR_STOP=1 -U lean -d sales_os_lean \
    -c "insert into public._lab_schema_migrations (filename) values ('$filename')"
done

docker compose $compose_args exec -T postgres psql \
  -v ON_ERROR_STOP=1 \
  -U lean \
  -d sales_os_lean \
  -c "grant select, insert, update, delete on all tables in schema public to lean_app;"
