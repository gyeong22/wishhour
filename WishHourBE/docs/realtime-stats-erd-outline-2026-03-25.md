# Realtime Stats ERD Outline 2026-03-25

## 목적

ERDCloud 에 지금 구조를 옮길 때
어떤 테이블을 그리고 어떤 관계를 표시해야 하는지
한 번에 정리한다.

## 먼저 그릴 테이블

핵심만 먼저 그리면 아래 7개다.

1. `wish`
2. `wish_raw`
3. `wish_stats_source`
4. `wish_live_counter`
5. `wish_stats_hourly`
6. `wish_stats_total`
7. `wish_stats_target`

보조 참조로 붙일 수 있는 테이블:

- `event`
- `country`
- `category`
- `target`
- `users`

## 테이블별 역할

### wish_raw

역할:

- ingest 멱등 처리 원본
- 요청을 처음 받은 raw payload 보관

관계:

- 처리 완료 후 `processed_wish_id`로 `wish`와 연결

### wish

역할:

- 실제 제품 소원 본문
- ACTIVE / HIDDEN 같은 상태를 가진다

관계:

- ACTIVE 시점에 `wish_stats_source`가 만들어진다

### wish_stats_source

역할:

- “무엇을 집계에 포함할지”를 결정하는 원본 source
- 현재 count 기준의 single source of truth

PK:

- `wish_id`

중요 컬럼:

- `event_id`
- `bucket_hour`
- `counted`
- `counted_at`
- `invalidated_at`
- `country_id`
- `recipient_type`
- `recipient_target_id`
- `recipient_user_id`
- `category_id`

관계:

- `wish_id -> wish.id`
- `event_id -> event.id`
- `country_id -> country.id`
- `category_id -> category.id` (TARGET 인 경우만)

### wish_live_counter

역할:

- overview 카드 숫자 전용 aggregate

PK:

- `(event_id, counter_key)`

중요 값:

- `RAW_TOTAL`
- `RAW_USER_TOTAL`
- `RAW_TARGET_TOTAL`

관계:

- 직접 FK 보다는 `wish_stats_source(event_id)`에서 파생된 aggregate 로 표현

### wish_stats_hourly

역할:

- 시간 버킷 기준 aggregate
- hourly / categories read model

PK:

- `(event_id, recipient_type, bucket_hour, country_id, category_id)`

관계:

- `wish_stats_source`에서 시간 버킷 기준으로 집계한 결과

### wish_stats_total

역할:

- 나라별 / 나라 안 카테고리별 누적 aggregate

PK:

- `(event_id, recipient_type, country_id, category_id)`

특수 규칙:

- `country_id = 0`
  - all countries
- `category_id = 0`
  - all categories

관계:

- `wish_stats_source`에서 누적 기준으로 집계한 결과

### wish_stats_target

역할:

- 카테고리별 / 전체 타겟 순위 aggregate

PK:

- `(event_id, category_id, target_id)`

관계:

- `target_id -> target.id`
- `wish_stats_source` 중 `recipient_type='TARGET'`만 집계한 결과
- 카테고리 선택형 순위 조회의 read model

## ERDCloud 에서 선 연결하는 방법

실선 FK 로 그릴 것:

- `wish_stats_source.wish_id -> wish.id`
- `wish_stats_source.event_id -> event.id`
- `wish_stats_source.country_id -> country.id`
- `wish_stats_source.category_id -> category.id`
- `wish_stats_target.target_id -> target.id`
- `wish_raw.processed_wish_id -> wish.id`

점선/설명선으로 표시할 것:

- `wish_stats_source -> wish_live_counter`
- `wish_stats_source -> wish_stats_hourly`
- `wish_stats_source -> wish_stats_total`
- `wish_stats_source -> wish_stats_target`

이유:

- 실제 DB FK 보다는 aggregate 파생 관계이기 때문이다.

## ERDCloud 설명 메모에 적을 문장

### wish_stats_source 메모

```text
집계 대상 원본 source.
counted=true 가 현재 실시간/누적 집계 포함 기준.
wish 1건당 1 row.
```

### wish_live_counter 메모

```text
overview 카드 숫자 전용 aggregate.
counter_key 이름은 RAW_* 이지만 실제 의미는 source(counted=true) 기준.
```

### wish_stats_hourly 메모

```text
시간 버킷 aggregate.
projection/hourly, projection/categories 조회 기준.
country_id/category_id 의 0 은 all 의미.
```

### wish_stats_total 메모

```text
누적 aggregate.
projection/countries 조회 기준.
country_id/category_id 의 0 은 all 의미.
```

## 지금 문서 기준으로 ERDCloud 1차에 꼭 넣을 것

- `wish_stats_source`를 중심에 놓기
- 왼쪽에 `wish_raw`, `wish`
- 오른쪽에 `wish_live_counter`, `wish_stats_hourly`, `wish_stats_total`
- 아래에 `wish_stats_target`

이렇게 두면
“raw -> wish -> source -> aggregate” 흐름이 한눈에 보인다.

## 새 문서를 만들 때 추천 목차

새 문서는 아래 순서로 정리하면 된다.

1. 문서 목적
2. 한 줄 요약
3. 실시간 5개 범위
4. 공개 API 맵
5. Redis key 맵
6. DB read model 맵
7. write path 흐름
8. 운영 반영 순서
9. verify 기준
10. 아직 제외된 범위

## 새 문서 제목 추천

- `실시간집계_API_Redis_DB_한눈정리`
- `실시간5개집계_구조와_운영반영정리`
- `wish_stats_source_기준_집계구조_정리`
