# Realtime Count Verification Scope 2026-03-25

## 목적

이 문서는 이번 브랜치에서 무엇이 바뀌었고,
지금 시점에 무엇을 확인할 수 있는지,
운영 배포 전에 어떤 순서로 판단해야 하는지를
MR description 기준으로 정리한다.

## 한 줄 요약

- 이번 브랜치는 `wish_stats_source(counted=true)` 기준으로
  실시간 5개 count 를 읽는 구조를 추가한다.
- 읽는 대상은 `wish_live_counter`, `wish_stats_total` 이다.
- 운영 DB에서는 backfill / verify 후 정합성까지 확인했다.
- 따라서 앱 배포 후 `overview`, `countries` 스모크만 통과하면
  이번 반영 범위는 닫을 수 있다.

## 이번 브랜치에서 바뀐 것

### 1. 실시간 카드 3개 read path 정리

- `GET /api/v1/stats/overview`
- 응답:
  - `total`
  - `userTotal`
  - `targetTotal`
- 읽는 테이블:
  - `wish_live_counter`

의미:

- key 이름은 아직 `RAW_TOTAL`, `RAW_USER_TOTAL`, `RAW_TARGET_TOTAL`
  이지만
- 실제 값 의미는 이제 `wish_stats_source(counted=true)` 기준이다.

### 2. 나라별 분포 read path 정리

- `GET /api/v1/stats/projection/countries?eventId={eventId}`
- `GET /api/v1/stats/projection/countries?eventId={eventId}&categoryId={categoryId}`
- 읽는 테이블:
  - `wish_stats_total`

의미:

- category 미선택이면 나라별 TOP 5
- category 선택이면 나라별 TOP 10
- 이 응답은 더 이상 기존 hourly 누적 계산을 직접 때리지 않고
  total aggregate 를 읽는다.

### 3. live counter 적재 기준 변경

- 기존:
  - ingest/raw 기준 증가
- 현재:
  - `wish_stats_source` 활성화 기준 증가

의미:

- `wish_raw` 여부와 분리하고
- 실제 집계 대상 source 기준으로 count 를 맞춘다.

## 지금 이 브랜치로 확인할 수 있는 것

### 1. 코드 레벨 확인

확인 가능:

- `overview`가 `wish_live_counter`를 읽는지
- `countries`가 `wish_stats_total`을 읽는지
- source 활성화 시 live counter / total aggregate 의미가 맞는지
- 관련 서비스 테스트가 통과하는지

확인 불가:

- 운영 데이터가 없는 로컬 DB에서는 실제 숫자 자체

즉 로컬 DB가 비어 있으면 API 응답이 `0` / `[]` 인 것은 정상이다.

### 2. 운영 DB 반영 확인

운영 DB에서는 아래를 확인할 수 있다.

- `wish_stats_source(counted=true)` 기준 recipient count
- `wish_live_counter` 기준 overview count
- `wish_stats_total` 기준 overall / country / category count
- verify mismatch query 결과

이 단계에서 확인한 운영 값:

- `eventId=1`
- `TARGET = 245`
- `USER = 23`
- `TOTAL = 268`

즉 아래 세 기준이 맞는 상태다.

- source 기준
- live counter 기준
- stats total 기준

### 3. 앱 배포 후 API 스모크 확인

배포 후에는 아래 요청 3개로 충분하다.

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

## 운영 DB 반영 순서

1. `docker/postgres/migration/2026-03-25_wish_live_counter_stats_total_tables.sql`
2. `docker/postgres/migration/manual/wish_live_counter_backfill.sql`
3. `docker/postgres/migration/manual/wish_stats_total_backfill.sql`
4. `docker/postgres/migration/manual/wish_live_counter_stats_total_verify.sql`
5. 그 다음 앱 배포

## verify PASS 기준

아래가 만족되면 PASS 로 본다.

- `wish_stats_source(counted=true)` 집계값과
  `wish_live_counter` 값이 일치
- `wish_stats_source(counted=true)` 집계값과
  `wish_stats_total(country_id=0, category_id=0)` 값이 일치
- verify mismatch query 결과가 `0 rows`

## backfill / reverify 를 다시 돌려야 하는 경우

이건 매 MR 때 하는 작업이 아니다.
운영 배포 시점 정합성 작업으로 보면 된다.

다시 돌려야 하는 경우:

- 운영 DB에 backfill 을 먼저 넣고
  앱 배포까지 시간이 꽤 지난 경우
- 그 사이 새 소원이 들어와 count 가 달라졌을 가능성이 있는 경우

다시 안 돌려도 되는 경우:

- backfill / verify 직후 바로 앱 배포하는 경우

즉 핵심은:

- 매 develop merge 때마다 하는 작업이 아니라
- 운영 cutover 직전에 count 를 다시 맞추는 작업이다.

## 이번 문서 기준으로 아직 안 닫는 범위

- `GET /api/v1/stats/timeline`
- `GET /api/v1/stats/projection/hourly`
- Redis key 재설계
- `ACTIVE -> HIDDEN` 차감 로직

## MR description 에 적을 핵심

- 이번 브랜치는 `wish_stats_source -> wish_live_counter / wish_stats_total` 구조를 추가한다.
- 실시간 5개 범위는 Redis 직접 read 가 아니라 DB aggregate read 로 정리했다.
- 운영 DB에서 `268 / 23 / 245` 정합성 확인을 끝냈다.
- 배포 직전 DB 반영 후 시간이 길어지면 backfill / verify 재실행이 필요할 수 있다.
