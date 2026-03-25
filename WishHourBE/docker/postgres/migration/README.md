# Migration 안내

이 폴더는 이미 생성된 DB에 반영해야 하는 스키마 변경 SQL을 두는 곳이다.

- `initdb/`
  - 빈 DB를 처음 만들 때만 자동 실행되는 bootstrap SQL이다.
- `manual/`
  - 반복 적용 가능한 seed 재실행 SQL을 두는 곳이다.
  - `wish_stats_source_backfill.sql` 같은 운영/개발 DB 데이터 보정용 수동 SQL도 이 경로에 둘 수 있다.
- `migration/`
  - 이미 존재하는 DB 구조를 바꿔야 할 때 사용하는 SQL을 둔다.
- `2026-03-20_country_audit_columns.sql`
  - `country` 테이블에 `created_at`, `updated_at`를 추가하고 기존 row를 backfill 한다.
- `2026-03-22_wish_stats_mvp_tables.sql`
  - `wish_stats_source`, `wish_stats_hourly`, `wish_target_stats` 기본 테이블을 만든다.
- `2026-03-23_stats_projection_recipient_hourly.sql`
  - `wish_stats_hourly`에 `recipient_type` 축을 추가하고 source 기준으로 hourly를 다시 만든다.
- `manual/wish_stats_source_backfill.sql`
  - 기존 ACTIVE wish를 `wish_stats_source`에 backfill 하는 수동 SQL이다.
  - `country_seed.sql`처럼 자동 재적용되는 파일이 아니라, 필요할 때만 직접 실행한다.
- `start-postgres-with-repeatable-seed.sh`
  - 기존 Postgres volume이 있는 상태로 컨테이너가 다시 시작되면
    `migration/*.sql`과 `manual/country_seed.sql`을 자동 적용한다.
- `scripts/*.ps1`
  - DB user/name 을 명시하지 않으면 실행 중인 컨테이너 `POSTGRES_USER`, `POSTGRES_DB` 를 우선 감지해서 사용한다.
  - 팀 표준 로컬값은 현재 `DB_NAME=star`, `DB_USERNAME=star`, `DB_PASSWORD=star1234` 다.
