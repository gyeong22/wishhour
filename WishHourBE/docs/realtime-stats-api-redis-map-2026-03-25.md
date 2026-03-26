# Realtime Stats API And Redis Map 2026-03-25

## 목적

이 문서는 현재 stats API가 어디를 읽고,
집계 write path 가 어디로 들어가며,
Redis 는 어떤 역할만 남아 있는지
남이 바로 따라갈 수 있게 정리한다.

## 한 줄 요약

- 실시간 5개는 Redis direct read 가 아니다.
- `overview`는 `wish_live_counter`
- `countries`는 `wish_stats_total`
- `timeline`만 Redis hour bucket 을 읽는다.

## 현재 공개 API 맵

### 1. overview

```http
GET /api/v1/stats/overview?eventId={eventId}
```

응답:

- `eventId`
- `total`
- `userTotal`
- `targetTotal`

read source:

- DB `wish_live_counter`

내부 의미:

- `RAW_TOTAL`
- `RAW_USER_TOTAL`
- `RAW_TARGET_TOTAL`

key 이름은 legacy 이지만,
실제 count 의미는 `wish_stats_source(counted=true)` 기준이다.

### 2. timeline

```http
GET /api/v1/stats/timeline?eventId={eventId}&size={size}
```

응답:

- 시간 버킷별 `wishCount`

read source:

- Redis `stats:event:{eventId}:hour:{yyyyMMddHH}`

현재 역할:

- 진행 중 타임라인 read
- 기본 size 는 24
- 최대 size clamp 는 14일치

### 3. projection countries

```http
GET /api/v1/stats/projection/countries?eventId={eventId}
GET /api/v1/stats/projection/countries?eventId={eventId}&categoryId={categoryId}
GET /api/v1/stats/projection/countries?eventId={eventId}&recipientType={USER|TARGET}
```

응답:

- `axisId`
- `wishCount`

read source:

- DB `wish_stats_total`

규칙:

- `categoryId` 없으면 전체 기준 나라 TOP 5
- `categoryId` 있으면 특정 카테고리 기준 나라 TOP 10
- `recipientType` 없으면 USER/TARGET 합산

### 4. projection hourly

```http
GET /api/v1/stats/projection/hourly?eventId={eventId}
```

read source:

- DB `wish_stats_hourly`

역할:

- 종료 후 추이 또는 조건별 시계열
- 현재 실시간 5개 범위 밖

### 5. projection categories

```http
GET /api/v1/stats/projection/categories?eventId={eventId}&countryId={countryId}
```

read source:

- DB `wish_stats_hourly`

역할:

- 나라 안 카테고리 분포
- 현재 실시간 5개 범위 밖

### 6. projection targets

```http
GET /api/v1/stats/projection/targets?eventId={eventId}&size={size}
GET /api/v1/stats/projection/targets?eventId={eventId}&categoryId={categoryId}&size={size}
```

read source:

- DB `wish_stats_target`

역할:

- 순위 탭 타겟 랭킹 조회
- `categoryId`가 있으면 카테고리별 타겟 TOP
- `categoryId`가 없으면 이벤트 전체 타겟 TOP

## 실시간 5개가 실제로 보는 것

실시간 5개는 아래를 의미한다.

- `overview.total`
- `overview.userTotal`
- `overview.targetTotal`
- category 미선택 countries TOP 5
- category 선택 countries TOP 10

즉 지금 제품 범위에서 먼저 보는 것은:

- 숫자 카드 3개
- 나라별 조회 모드 2개

## write path 맵

### 1. ingest

`WishIngestService`

역할:

- `wish_raw` 저장
- `wish` 생성

주의:

- 여기서는 더 이상 `wish_live_counter`를 직접 올리지 않는다.

### 2. projection source 적재

`WishStatsProjectionService.recordWishActivated(...)`

전제:

- wish status 가 `ACTIVE`
- 동일 wish 가 아직 `wish_stats_source`에 없을 것

저장/증가 대상:

- `wish_stats_source`
- `wish_live_counter`
- `wish_stats_hourly`
- `wish_stats_total`
- `wish_stats_target` (TARGET 인 경우만 유지)

### 3. Redis 반영

`WishStatsRedisAfterCommitService`
-> `StatsAggregationService`

조건:

- DB projection commit 이후 AFTER_COMMIT 이벤트

증가 대상 Redis key:

- `stats:total`
- `stats:hour:{yyyyMMddHH}`
- `stats:country:{countryId}`
- `stats:event:{eventId}:total`
- `stats:event:{eventId}:hour:{yyyyMMddHH}`
- `stats:event:{eventId}:country:{countryId}`

현재 공개 read 와의 관계:

- `timeline`은 `stats:event:{eventId}:hour:{yyyyMMddHH}` read
- `overview`는 Redis 가 아니라 `wish_live_counter` read
- `countries`는 Redis 가 아니라 `wish_stats_total` read

## Redis key 맵

현재 코드상 key 포맷:

- global total
  - `stats:total`
- global hour bucket
  - `stats:hour:{yyyyMMddHH}`
- global country count
  - `stats:country:{countryId}`
- event total
  - `stats:event:{eventId}:total`
- event hour bucket
  - `stats:event:{eventId}:hour:{yyyyMMddHH}`
- event country count
  - `stats:event:{eventId}:country:{countryId}`

현재 직접 public API 에서 읽는 key:

- `stats:event:{eventId}:hour:{yyyyMMddHH}`

현재 직접 public API 에서 안 읽는 key:

- `stats:total`
- `stats:hour:{yyyyMMddHH}`
- `stats:country:{countryId}`
- `stats:event:{eventId}:total`
- `stats:event:{eventId}:country:{countryId}`

## DB read model 맵

### wish_stats_source

역할:

- 집계 대상 원본 source
- wish 1건당 1 row
- counted=true 가 실제 집계 포함 대상

주요 컬럼:

- `wish_id`
- `event_id`
- `bucket_hour`
- `counted`
- `counted_at`
- `country_id`
- `recipient_type`
- `category_id`

### wish_live_counter

역할:

- overview 카드 숫자 전용 read model

PK:

- `(event_id, counter_key)`

### wish_stats_hourly

역할:

- 시간대별 / 조건별 추이 read model

PK:

- `(event_id, recipient_type, bucket_hour, country_id, category_id)`

### wish_stats_total

역할:

- 나라별 / 나라 안 카테고리 누적 read model

PK:

- `(event_id, recipient_type, country_id, category_id)`

규칙:

- `country_id = 0`, `category_id = 0`
  - recipientType 별 전체 누적
- `country_id != 0`, `category_id = 0`
  - 나라별 누적
- `country_id != 0`, `category_id != 0`
  - 나라 안 카테고리별 누적

## 운영에서 확인하는 기본 요청

```http
GET /api/v1/stats/overview?eventId=1
GET /api/v1/stats/projection/countries?eventId=1
GET /api/v1/stats/projection/countries?eventId=1&categoryId=7
GET /api/v1/stats/timeline?eventId=1&size=24
```

## 주의사항

- `ACTIVE -> HIDDEN` 차감은 아직 구현하지 않았다.
- `overview`는 Redis read 가 아니라 DB read 라는 점을 문서에서 계속 분리해서 써야 한다.
- `countries`는 `wish_stats_total`, `categories/hourly`는 아직 `wish_stats_hourly`를 읽는다.
- 현재 구조는 “Redis 제거”가 아니라 “실시간 5개는 DB aggregate 로 안정화”라고 보는 게 맞다.
