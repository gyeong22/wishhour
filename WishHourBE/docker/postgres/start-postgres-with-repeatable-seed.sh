#!/usr/bin/env bash
set -Eeuo pipefail

pgdata_dir="${PGDATA:-/var/lib/postgresql/data}"
db_name="${POSTGRES_DB:-postgres}"
db_user="${POSTGRES_USER:-postgres}"
entrypoint_bin="/usr/local/bin/docker-entrypoint.sh"

export PGPASSWORD="${POSTGRES_PASSWORD:-}"

is_fresh_db=0
if [ ! -s "${pgdata_dir}/PG_VERSION" ]; then
  is_fresh_db=1
fi

forward_signal() {
  if [ -n "${postgres_pid:-}" ] && kill -0 "${postgres_pid}" 2>/dev/null; then
    kill -TERM "${postgres_pid}" 2>/dev/null || true
  fi
}

trap forward_signal INT TERM

"${entrypoint_bin}" "$@" &
postgres_pid=$!

wait_for_postgres() {
  until pg_isready -h 127.0.0.1 -U "${db_user}" -d "${db_name}" >/dev/null 2>&1; do
    if ! kill -0 "${postgres_pid}" 2>/dev/null; then
      echo "[repeatable-seed] postgres exited before becoming ready" >&2
      wait "${postgres_pid}"
      exit 1
    fi
    sleep 1
  done
}

apply_repeatable_sql() {
  local sql

  for sql in /docker-postgres/migration/*.sql; do
    [ -e "${sql}" ] || continue
    echo "[repeatable-seed] applying migration: ${sql}"
    psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U "${db_user}" -d "${db_name}" -f "${sql}"
  done

  if [ -f /docker-postgres/manual/country_seed.sql ]; then
    echo "[repeatable-seed] applying seed: /docker-postgres/manual/country_seed.sql"
    psql -v ON_ERROR_STOP=1 -h 127.0.0.1 -U "${db_user}" -d "${db_name}" -f /docker-postgres/manual/country_seed.sql
  fi
}

if [ "${is_fresh_db}" -eq 1 ]; then
  echo "[repeatable-seed] fresh database detected; relying on /docker-entrypoint-initdb.d"
else
  echo "[repeatable-seed] existing database detected; applying repeatable SQL after startup"
  wait_for_postgres
  apply_repeatable_sql
fi

wait "${postgres_pid}"
