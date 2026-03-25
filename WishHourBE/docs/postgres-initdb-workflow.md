# Postgres Initdb Team Guide

## 목적

팀원이 Postgres 초기화와 country seed 적용을 상황별로 헷갈리지 않게 실행하는 가이드다.

## 중요

- 현재 팀 표준 로컬 DB 값은 `DB_NAME=star`, `DB_USERNAME=star`, `DB_PASSWORD=star1234` 다.
- `scripts/*.ps1` 는 아래 우선순위로 DB target 을 자동 감지한다.
  - 명시 파라미터 `-DbUser/-DbName`
  - 현재 셸 환경변수 `DB_USERNAME`, `DB_NAME`
  - 실행 중인 컨테이너 `POSTGRES_USER`, `POSTGRES_DB`
  - repo root `.env`
- 따라서 로컬마다 DB 이름이 달라도 스크립트는 기본 실행만으로 맞는 DB target 을 잡도록 유지한다.
- 직접 `docker exec ... psql ...` 확인할 때도 `app/app` 같은 고정값보다 컨테이너 env 기준 명령을 권장한다.

## 먼저 구분할 것

### 새 DB를 처음 올리는 경우
- `initdb/` 자동 실행 경로를 사용한다.

### 이미 DB가 있는 상태에서 country seed만 다시 넣는 경우
- `manual/` 경로를 사용한다.

### 기존 DB schema 자체를 바꾸는 경우
- `migration/` 경로를 사용한다.

## 파일 역할

```text
docker/postgres/
  initdb/
    01_schema.sql
    02_country_seed.sql
  manual/
    country_seed.sql
    wish_stats_source_backfill.sql
  migration/
    README.md
  start-postgres-with-repeatable-seed.sh

scripts/
  apply-country-audit-migration.ps1
  apply-stats-recipient-hourly-migration.ps1
  apply-wish-stats-source-backfill.ps1
  generate_country_init_sql.ps1
  apply-country-seed.ps1
```

## 가이드 1. 새 DB를 처음 올릴 때

### 언제 쓰나
- 새 팀원이 처음 환경을 올릴 때
- `postgres_data` 볼륨을 지운 뒤 다시 시작할 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d postgres
```

### 기대 결과
- `docker/postgres/initdb/01_schema.sql` 실행
- `docker/postgres/initdb/02_country_seed.sql` 실행
- `country` 테이블 생성
- country seed 자동 입력
- `created_at`, `updated_at` audit 컬럼 자동 반영

### 확인 명령
```powershell
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS country_count FROM country;"'
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT country_id, country_code FROM country WHERE country_code IN ('\''KR'\'','\''US'\'','\''JP'\'') ORDER BY country_code;"'
```

## 가이드 2. 기존 DB / 기존 volume으로 다시 올릴 때

### 언제 쓰나
- 이미 `postgres_data` 볼륨이 살아 있는 상태에서
- `docker compose up -d postgres` 또는 컨테이너 재기동을 할 때

### 현재 동작
- `docker/postgres/start-postgres-with-repeatable-seed.sh`가 자동 실행된다
- Postgres가 뜬 뒤 `migration/*.sql`을 먼저 적용한다
- 그 다음 `manual/country_seed.sql`을 자동 적용한다

### 기대 결과
- 기존 DB에도 `created_at`, `updated_at` 같은 schema 보정이 자동 반영
- country seed가 upsert로 자동 재적용
- 따라서 기존 volume에서도 `up`만 다시 하면 최신 country 기준으로 맞춰진다

### 확인 명령
```powershell
docker logs star-postgres-dev --tail 200
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS country_count FROM country;"'
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT column_name, column_default, is_nullable FROM information_schema.columns WHERE table_name = '\''country'\'' AND column_name IN ('\''created_at'\'','\''updated_at'\'') ORDER BY column_name;"'
```

## 가이드 3. 기존 DB에 country seed만 즉시 다시 넣을 때

### 언제 쓰나
- 컨테이너 재기동 없이 지금 바로 seed를 다시 반영하고 싶을 때
- `country` 테이블 구조는 이미 최신 상태일 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1
```

### 특정 DB에 넣고 싶을 때
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-seed.ps1 -DbName app
```

### 기대 결과
- 기존 DB 구조는 유지
- `docker/postgres/manual/country_seed.sql`만 재적용
- `country` 데이터 upsert 반영

### 확인 명령
```powershell
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS country_count FROM country;"'
```

## 가이드 4. 기존 DB에 country audit 컬럼을 즉시 반영할 때

### 언제 쓰나
- `created_at`, `updated_at` 컬럼/default를 기존 `country` 테이블에도 맞춰야 할 때
- 컨테이너 재기동 없이 바로 schema를 맞추고 싶을 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-country-audit-migration.ps1
```

### 기대 결과
- `docker/postgres/migration/2026-03-20_country_audit_columns.sql` 적용
- 기존 `country` row의 `created_at`, `updated_at` null 값 백필
- `created_at default now()`, `updated_at default now()` 반영

### 확인 명령
```powershell
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT column_name, column_default, is_nullable FROM information_schema.columns WHERE table_name = '\''country'\'' AND column_name IN ('\''created_at'\'','\''updated_at'\'') ORDER BY column_name;"'
```

## 가이드 5. 기존 DB에 stats recipient_type migration을 즉시 반영할 때

### 언제 쓰나
- `wish_stats_hourly` 테이블은 이미 있는데
- 운영/개발 DB에 `recipient_type` 컬럼이 빠져 있을 때
- `projection/hourly` 같은 최신 stats API가 컬럼 미존재로 실패할 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-stats-recipient-hourly-migration.ps1
```

### 특정 DB에 적용하고 싶을 때
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\apply-stats-recipient-hourly-migration.ps1 -ContainerName star-postgres-dev -DbUser star -DbName star
```

### 기대 결과
- `wish_stats_hourly`에 `recipient_type` 컬럼이 추가된다
- PK가 `(event_id, recipient_type, bucket_hour, country_id, category_id)` 기준으로 맞춰진다
- `wish_stats_source` 기준으로 `wish_stats_hourly`가 다시 적재된다

### 확인 명령
```powershell
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = '\''wish_stats_hourly'\'' ORDER BY ordinal_position;"'
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS wish_stats_hourly_count FROM wish_stats_hourly;"'
```

## 가이드 6. Postgres 최초 초기화를 다시 재현하고 싶을 때

### 언제 쓰나
- `initdb` 자동 실행이 실제로 되는지 다시 확인하고 싶을 때
- 새 팀원 환경과 같은 상태를 재현하고 싶을 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
docker compose -f docker-compose.yml -f docker-compose-dev.yml stop postgres
docker compose -f docker-compose.yml -f docker-compose-dev.yml rm -f postgres
docker volume rm wishhourbe_postgres_data
docker compose -f docker-compose.yml -f docker-compose-dev.yml up -d postgres
```

### 확인 명령
```powershell
docker logs star-postgres-dev --tail 200
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS country_count FROM country;"'
```

## 가이드 7. 기존 DB에 wish -> wish_stats_source backfill 을 즉시 반영할 때

### 언제 쓰나
- 과거 ACTIVE 소원이 `wish_stats_source`에 누락되어 있을 때
- 홈 total이나 projection 기준 원본을 기존 `wish` 기준으로 맞춰야 할 때
- 컨테이너 재기동 없이 지금 바로 backfill 하고 싶을 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\apply-wish-stats-source-backfill.ps1
```

### 특정 DB에 적용하고 싶을 때
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\apply-wish-stats-source-backfill.ps1 -ContainerName star-postgres-dev -DbUser star -DbName star
```

### 기대 결과
- 기존 ACTIVE 소원이 `wish_stats_source`에 중복 없이 backfill 된다
- `wish_stats_source` 기준 count 를 홈 total 기준 원본으로 쓸 수 있다
- 이후 필요하면 `wish_stats_hourly` 재구성 SQL을 다시 적용하면 된다

### 확인 명령
```powershell
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS active_wish_count FROM wish WHERE status = '\''ACTIVE'\'';"'
docker exec star-postgres-dev sh -lc 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT COUNT(*) AS counted_source_count FROM wish_stats_source WHERE counted = TRUE;"'
```

## 가이드 8. CSV 기준 SQL을 다시 생성할 때

### 언제 쓰나
- country seed CSV가 바뀌었을 때
- `initdb/manual/init.sql` 파일들을 다시 생성해야 할 때

### 실행 명령
```powershell
cd "C:\Users\SSAFY\Desktop\2학기 2PJT\S14P21C107\WishHourBE"
powershell -ExecutionPolicy Bypass -File .\scripts\generate_country_init_sql.ps1
```

### 갱신되는 파일
- `docker/postgres/initdb/01_schema.sql`
- `docker/postgres/initdb/02_country_seed.sql`
- `docker/postgres/manual/country_seed.sql`
- `docker/postgres/init.sql`

## 가이드 9. schema 변경이 필요할 때

### 규칙
- `initdb/`에 넣지 않는다
- `manual/`에 넣지 않는다
- `migration/`으로 분리한다

### 이유
- `initdb`는 새 DB 최초 bootstrap 용도
- `manual`은 반복 가능한 seed 용도
- schema 변경은 기존 DB에도 반영돼야 하므로 별도 migration으로 관리해야 한다

## 주의사항

### 1) `initdb/`는 매번 자동 재실행되지 않는다
- 빈 DB 최초 초기화 때만 자동 실행된다

### 2) 기존 volume 재기동은 repeatable SQL이 자동 반영된다
- `migration/*.sql` 먼저 적용
- `manual/country_seed.sql` 다음 적용

### 3) `manual`과 `migration` 스크립트는 즉시 반영용이다
- 컨테이너를 재기동하지 않고 바로 반영할 때 사용한다

### 4) `init.sql`은 legacy 호환용이다
- 운영 기준은 `initdb/`와 `manual/`이다
