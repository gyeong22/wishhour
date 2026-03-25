# Realtime Count Deploy Check 2026-03-25

## 목적

`wish_stats_source -> wish_live_counter / wish_stats_total` 전환 기준으로
운영 DB 반영 상태와 배포 직전 주의사항을 짧게 남긴다.

## 이번 반영 범위

- `GET /api/v1/stats/overview`
  - `wish_live_counter` read
- `GET /api/v1/stats/projection/countries`
  - `wish_stats_total` read

이번 범위는 실시간 5개만 본다.

- `overview.total`
- `overview.userTotal`
- `overview.targetTotal`
- category 미선택 countries TOP 5
- category 선택 countries TOP 10

## 운영 DB 적용 파일

1. `docker/postgres/migration/2026-03-25_wish_live_counter_stats_total_tables.sql`
2. `docker/postgres/migration/manual/wish_live_counter_backfill.sql`
3. `docker/postgres/migration/manual/wish_stats_total_backfill.sql`
4. `docker/postgres/migration/manual/wish_live_counter_stats_total_verify.sql`

## 2026-03-25 확인값

운영 DB에서 최종 확인한 값은 아래와 같다.

- `wish_stats_source(counted=true, event_id=1)`
  - `TARGET = 245`
  - `USER = 23`
  - `TOTAL = 268`
- `wish_live_counter(event_id=1)`
  - `RAW_TARGET_TOTAL = 245`
  - `RAW_USER_TOTAL = 23`
  - `RAW_TOTAL = 268`
- `wish_stats_total(event_id=1, country_id=0, category_id=0)`
  - `TARGET = 245`
  - `USER = 23`

즉 source / live counter / total aggregate 기준값이 맞는다.

## 배포 조건

아래가 만족되면 앱 배포 가능으로 본다.

1. DDL 적용 완료
2. `wish_live_counter_backfill.sql` 완료
3. `wish_stats_total_backfill.sql` 완료
4. verify mismatch query 결과 `0 rows`
5. 그 다음 앱 배포

## 주의사항

- `wish_live_counter_backfill.sql`, `wish_stats_total_backfill.sql`은 둘 다 `TRUNCATE` 후 재삽입 방식이다.
- DB 반영 후 앱 배포까지 시간이 길어지면 그 사이 새 소원이 들어와 count 가 다시 어긋날 수 있다.
- 따라서 운영 반영 후 바로 배포하지 못하면, 배포 직전에 backfill 2개와 verify를 다시 한 번 돌리는 것이 안전하다.
- `counter_key` 이름은 아직 `RAW_*` 이지만 실제 의미는 `wish_stats_source(counted=true)` 기준이다.
- `ACTIVE -> HIDDEN` 차감은 이번 반영 범위에 없다.

## 배포 후 스모크

```http
GET /api/v1/stats/overview?eventId=1
GET /api/v1/stats/projection/countries?eventId=1
GET /api/v1/stats/projection/countries?eventId=1&categoryId=7
```

기대:

- `overview.total = 268`
- `overview.userTotal = 23`
- `overview.targetTotal = 245`
- countries 응답이 빈 배열이 아니어야 한다
