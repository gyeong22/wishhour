업데이트: 2026-03-26

# WishHourBE 프로젝트 가이드

작성 기준일: 2026-03-26
기준 저장소: `WishHourBE`
대상 독자: 이 프로젝트를 처음 읽는 사람, 그리고 작업 전에 저장소를 빠르게 파악해야 하는 AI 에이전트

## 1. 문서 목적

이 문서는 `WishHourBE` 백엔드의 구조를 "패키지 트리" 수준에서 끝내지 않고, 실제로 어떤 책임이 어디에 있고 어떤 흐름으로 연결되는지까지 설명하기 위한 안내서다.

이 프로젝트는 단순한 CRUD API 서버가 아니다. 다음 요소가 함께 엮여 있다.

- 일반 REST API
- JWT 기반 인증/인가
- 소셜 로그인
- Redis 기반 보조 상태 저장
- Kafka 기반 비동기 이벤트 처리
- SSE 기반 실시간 브로드캐스트
- 통계 Projection
- LLM 기반 키워드 추출
- Embedding 및 `pgvector` 저장
- 신고/모더레이션 처리

즉, 어떤 기능을 수정할 때 한 패키지만 보면 끝나지 않는 경우가 많다. 특히 `wish`, `stats`, `outbox`, `keyword`, `realtime`, `wishingest`는 함께 읽어야 맥락이 잡힌다.

---

## 2. 한눈에 보는 프로젝트

### 2.1 프로젝트 한 줄 요약

`WishHourBE`는 "소원/위시"를 생성하고, 검색하고, 공유 링크로 전달하고, 신고하고, 통계와 실시간 스트림으로 보여주는 Spring Boot 백엔드다.

### 2.2 기술 스택

`pom.xml` 기준 주요 스택은 다음과 같다.

- Java 17
- Spring Boot 3.5.10
- Spring Web
- Spring Data JPA
- Spring Security
- Spring Validation
- Spring Mail
- Spring Kafka
- Spring Data Redis
- PostgreSQL
- `pgvector`
- `hibernate-vector`
- OpenKoreanText
- Actuator + Prometheus

### 2.3 런타임 특징

- 메인 애플리케이션은 `@EnableJpaAuditing`, `@EnableScheduling`을 사용한다.
- 프로필 기본값은 `dev`다.
- `spring.jpa.open-in-view=false` 이므로 지연 로딩에 의존한 컨트롤러 코드는 피해야 한다.
- 통계/아웃박스/실시간 기능 때문에 스케줄러와 비동기 소비자 개념이 중요하다.

---

## 3. 루트 디렉터리 구조

루트 기준 핵심 디렉터리는 아래와 같다.

```text
WishHourBE/
├─ src/
│  ├─ main/
│  │  ├─ java/com/star/wishhourbe
│  │  └─ resources
│  └─ test/java/com/star/wishhourbe
├─ docker/
│  └─ postgres/
├─ docs/
├─ scripts/
├─ kaya/
├─ pom.xml
├─ docker-compose.yml
├─ docker-compose-dev.yml
└─ docker-compose-prod.yml
```

### 3.1 각 디렉터리 역할

- `src/main/java/com/star/wishhourbe`
  - 실제 애플리케이션 코드가 있는 루트 패키지다.
- `src/main/resources`
  - `application.properties`, 프로필별 설정, 정적 파일이 있다.
- `src/test/java/com/star/wishhourbe`
  - 주요 서비스/컨트롤러/인증/통계 관련 테스트가 들어 있다.
- `docker/postgres`
  - PostgreSQL 초기 스키마, 시드, 마이그레이션, 수동 SQL이 모여 있다.
- `docs`
  - API 설계안, 통계 검증 메모, 운영 체크 문서가 있다.
- `scripts`
  - DB 시드/보정/마이그레이션 적용용 PowerShell 스크립트가 있다.
- `kaya`
  - 사람이나 AI가 작업 전에 읽을 내부 가이드 문서를 두기 좋은 공간이다.

---

## 4. 소스 패키지 전체 구조

메인 코드 루트는 다음과 같다.

```text
src/main/java/com/star/wishhourbe
├─ analysis
├─ category
├─ common
├─ country
├─ event
├─ global
├─ inquiry
├─ keyword
├─ mail
├─ moderation
├─ outbox
├─ realtime
├─ redis
├─ report
├─ sharelink
├─ social
├─ stats
├─ target
├─ user
├─ wish
├─ wishingest
└─ wishraw
```

이 구조는 크게 세 층으로 읽으면 편하다.

- 핵심 비즈니스 도메인
  - `wish`, `target`, `user`, `event`, `sharelink`, `report`, `category`, `country`, `inquiry`
- 횡단 인프라/플랫폼
  - `global`, `common`, `redis`, `mail`, `social`, `moderation`
- 비동기/실시간/통계/AI 파이프라인
  - `wishraw`, `wishingest`, `outbox`, `keyword`, `realtime`, `stats`, `analysis`

---

## 5. 패키지별 역할 상세

아래 설명은 실제 디렉터리와 클래스 이름을 기준으로 정리한 것이다.

### 5.1 `wish`

이 프로젝트의 중심 도메인이다.

하위 구조:

```text
wish/
├─ controller
├─ dto
├─ entity
├─ repository
└─ service
```

주요 책임:

- 위시 생성
- 위시 상세 조회
- 위시 검색
- 링크 기반 위시 생성
- 보낸 위시 / 받은 위시 조회
- 위시 상태 변경
- 실시간 노출용 위시 목록 조회

핵심 파일:

- `wish/controller/WishController.java`
  - 공개 위시 API 진입점
- `wish/controller/UserWishController.java`
  - 로그인 사용자 기준 inbox/sent 조회
- `wish/service/WishServiceImpl.java`
  - 실제 비즈니스 로직의 중심
- `wish/entity/Wish.java`
  - 위시 핵심 엔티티
- `wish/entity/WishStatus.java`
  - `ACTIVE`, `HIDDEN`, `REPORTED`, `DELETED` 등 상태 관리
- `wish/entity/RecipientType.java`
  - 수신 대상이 `TARGET`인지 `USER`인지 구분

읽을 때 중요한 포인트:

- 일반 위시는 `TARGET` 대상 위시와 `USER` 대상 위시가 모두 존재한다.
- 위시 생성 시 모더레이션 검사를 거친다.
- 정상 생성된 위시는 통계 Projection과 Outbox 이벤트까지 이어진다.
- `WishServiceImpl`은 단순 CRUD 서비스가 아니라 여러 도메인을 연결하는 허브에 가깝다.

### 5.2 `target`

위시의 수신 대상이 되는 "대상명" 관리 영역이다.

하위 구조:

```text
target/
├─ controller
├─ dto
├─ entity
├─ repository
└─ service
```

주요 책임:

- 대상(Target) 생성/조회/수정/삭제
- 대상 검색
- 자동완성(suggest)
- 위시 생성 시 대상명 + 카테고리 기준 `getOrCreate`

핵심 포인트:

- `TargetServiceImpl#getOrCreateTargetId`가 중요한 메서드다.
- 위시 생성 시 없는 타깃이면 새로 insert할 수 있다.
- 중복 생성 경쟁 상황은 `DataIntegrityViolationException` 재조회 방식으로 방어한다.
- 현재 공개 `suggest` 경로는 `TargetRepository#suggest` native query를 통해 `target.name`을 직접 본다.
- `TargetAlias` 엔티티/리포지토리는 존재하지만, 현재 핵심 자동완성 경로의 중심은 아니다.

### 5.3 `user`

일반 사용자 계정 도메인이다.

주요 책임:

- 회원가입
- 사용자 정보 조회/수정
- 비밀번호 변경/초기화
- 회원 탈퇴

핵심 포인트:

- 회원 탈퇴 시 Refresh Token도 함께 정리한다.
- `allowAnonymousWish` 값이 링크 기반 위시 허용 여부 판단에 사용된다.

### 5.4 `global`

전역 설정과 인증/보안 관련 패키지다.

하위 구조:

```text
global/
├─ auth
└─ config
```

#### `global/auth`

주요 책임:

- 로그인 필터
- JWT 파싱/검증
- 사용자 상세 정보 로딩
- 회원가입/토큰 재발급/로그아웃

핵심 포인트:

- 로그인은 `AuthController`가 아니라 `DefaultAuthenticationFilter`가 `/api/v1/auth/login`을 처리한다.
- `AuthController`는 주로 refresh, logout, signup, email check, delete를 담당한다.
- JWT Access Token과 Refresh Token을 함께 운용한다.
- Refresh Token은 Redis에 저장된다.

#### `global/config`

주요 책임:

- `SecurityConfig`
- CORS 설정
- GMS/모더레이션 관련 설정

특히 `SecurityConfig`를 먼저 읽어야 하는 경우:

- 어떤 API가 인증 없이 열려 있는지 확인해야 할 때
- 로그인/토큰 흐름을 이해할 때
- Filter 체인 순서를 확인해야 할 때

### 5.5 `social`

소셜 로그인용 패키지다.

구조는 일반적인 `controller/service/repository/entity` 분할이 아니라 provider 중심이다.

```text
social/
├─ entity
├─ google
├─ kakao
├─ naver
├─ repository
└─ service
```

주요 책임:

- 구글/카카오/네이버 OAuth callback 처리
- provider 사용자 정보를 내부 사용자와 연결
- 소셜 가입 또는 로그인 처리

핵심 포인트:

- 각 provider 컨트롤러가 callback endpoint를 가진다.
- 공통 가입/로그인 연결은 `SocialLoginService`가 담당한다.
- 일부 소셜 계정은 provider 메일이 없을 수 있어 내부용 synthetic email을 생성한다.

### 5.6 `sharelink`

유저 대상 위시를 보내기 위한 공유 링크 관리 패키지다.

주요 책임:

- 이벤트별 사용자 공유 링크 생성
- 토큰으로 공유 링크 상세 조회
- 공유 URL 반환

핵심 포인트:

- 공유 링크는 `eventId`, `userId`, `token`, `expireAt`를 갖는다.
- 이미 생성된 링크가 있으면 재사용한다.
- 프론트 URL은 `app.share-link.base-url` 설정을 사용한다.

### 5.7 `report`

위시 신고 도메인이다.

주요 책임:

- 위시 신고 생성
- 본인 신고 조회
- 관리자 신고 조회

핵심 포인트:

- 자기 자신이 쓴 위시는 신고할 수 없다.
- 같은 사용자가 같은 위시를 중복 신고할 수 없다.
- 대상 타입이 `USER`인 위시는 바로 `REPORTED` 처리된다.
- 대상 타입이 `TARGET`인 위시는 신고 누적 수가 임계치 이상일 때 `REPORTED` 처리된다.

### 5.8 `stats`

통계 관련 기능이 가장 많이 모여 있는 패키지다.

하위 구조:

```text
stats/
├─ controller
├─ dto
├─ entity
├─ event
├─ redis
├─ repository
└─ service
```

주요 책임:

- 이벤트 단위 실시간 카운트
- 시간대별 통계
- 국가/카테고리/타깃별 집계
- Redis read model 조회
- DB projection 누적

핵심 파일:

- `StatsController`
  - 개요/타임라인 조회
- `StatsProjectionController`
  - hourly / countries / categories / targets 조회
- `StatsQueryService`
  - Redis + live counter read model 조회
- `WishStatsProjectionService`
  - 위시 활성화 시 DB projection 적재
- `WishStatsRedisAfterCommitService`
  - commit 이후 Redis 집계 반영

읽을 때 중요한 포인트:

- 통계는 하나의 저장소만 쓰지 않는다.
- DB projection 테이블과 Redis 집계가 함께 존재한다.
- 위시가 `ACTIVE` 상태일 때만 집계된다.
- `after commit` 이벤트를 이용해 Redis 반영 시점을 맞춘다.

### 5.9 `realtime`

SSE 기반 실시간 위시/참여자 수 브로드캐스트를 담당한다.

하위 구조:

```text
realtime/
├─ consumer
├─ controller
├─ dto
├─ presence
├─ service
└─ sse
```

주요 책임:

- SSE 연결 수립
- 참여자 수 집계
- heartbeat 전송
- Kafka 이벤트 기반 실시간 위시 전파

핵심 포인트:

- `/api/v1/wishes/stream`이 SSE 엔드포인트다.
- 현재 `global` 채널 중심으로 동작한다.
- 참여자 수는 `PresenceService`를 통해 관리한다.
- Kafka에서 `wish.created` 이벤트를 받아 SSE로 브로드캐스트한다.

### 5.10 `outbox`

비동기 이벤트 발행을 위한 아웃박스 패턴 구현 패키지다.

구조:

```text
outbox/
├─ config
├─ dto
├─ entity
├─ publisher
└─ repository
```

주요 책임:

- 도메인 이벤트를 Outbox 테이블에 저장
- 스케줄러로 PENDING 이벤트 조회
- Kafka 발행
- 재시도/실패 backoff 관리

핵심 포인트:

- `OutboxPublisher`는 스케줄 기반으로 pending 이벤트를 publish한다.
- 이벤트 종류로 `WISH_CREATED`, `WISH_KEYWORDS_EXTRACTED`, 레거시 `WISH_RAW_CREATED`가 보인다.
- 발행 실패 시 next retry time을 증가시킨다.

### 5.11 `keyword`

위시에서 키워드를 추출하고, 키워드 임베딩을 생성하는 패키지다.

구조:

```text
keyword/
├─ consumer
├─ dto
├─ entity
├─ repository
└─ service
```

주요 책임:

- 위시 본문에서 핵심 키워드 추출
- 키워드 저장
- 위시-키워드 연결 저장
- 키워드 임베딩 생성

핵심 포인트:

- `WishCreatedKeywordConsumer`가 `wish.created` 이벤트를 소비한다.
- 키워드 추출은 `KeywordExtractionServiceImpl`에서 LLM을 사용한다.
- 키워드 임베딩 생성은 `WishKeywordsExtractedEmbeddingConsumer`가 이어서 처리한다.
- 즉, `wish.created -> keyword extraction -> keyword embedding` 순서의 파이프라인이 있다.

### 5.12 `common`

공통 유틸리티와 응답/예외/AI 클라이언트가 모여 있는 패키지다.

구조:

```text
common/
├─ ai
├─ entity
├─ exception
├─ response
└─ util
```

세부 설명:

- `common/response`
  - `ApiResponse`, 페이지 응답 래퍼 제공
- `common/exception`
  - `CustomException`, `ErrorCode`, `GlobalExceptionHandler`
- `common/entity`
  - 공통 `BaseEntity`
- `common/util`
  - 해시, 지리 관련 유틸
- `common/ai`
  - LLM client, embedding client, 관련 DTO/service

핵심 포인트:

- 대부분의 컨트롤러 응답은 `ApiResponse<T>` 형식이다.
- 예외는 전역 핸들러를 통해 공통 포맷으로 반환된다.
- AI 연동은 `gms` OpenAI-compatible endpoint를 통해 호출된다.

### 5.13 `moderation`

모더레이션 점수 계산 및 결과 반영 영역이다.

주요 책임:

- 위시 본문 유해성 검사
- 모더레이션 결과 저장/조회
- 외부 ML 스코어링 서비스 호출

핵심 포인트:

- 위시 생성 직후 `WishServiceImpl`에서 모더레이션을 호출한다.
- 허용되지 않는 경우 위시 상태를 `HIDDEN`으로 바꾼다.

### 5.14 `mail`

메일 인증/비밀번호 재설정 관련 기능이다.

주요 책임:

- 이메일 인증 코드 발송
- 인증 코드 확인
- 비밀번호 재설정용 이메일 인증

구조상의 특징:

- 다른 도메인과 달리 `MailController`가 `mail` 루트에 위치한다.
- Redis 기반 인증 코드 TTL 설정을 사용한다.

### 5.15 `redis`

Redis 접근 공통부다.

주요 책임:

- Redis 설정
- 공통 서비스
- 템플릿 래퍼

주로 사용하는 기능:

- 이메일 인증 코드 저장
- 인증 토큰/블랙리스트
- 통계 read model
- 실시간 presence

### 5.16 `country`

국가 관련 정보 조회 패키지다.

주요 책임:

- 국가 목록/상세/코드 조회
- 국가 식별 관련 API

보조 포인트:

- 기본 국가 설정은 `KR`, `410` 방향으로 잡혀 있다.
- 위시 생성 로직에서도 현재 기본 국가값을 사용한다.

### 5.17 `category`

카테고리 조회/상세 기능 패키지다.

주요 책임:

- 카테고리 목록 조회
- 카테고리 상세 조회

### 5.18 `event`

이벤트 도메인 패키지다.

주요 책임:

- 이벤트 생성/조회/수정/삭제
- 공유 링크 생성의 상위 컨텍스트 제공

### 5.19 `inquiry`

고객 문의 도메인이다.

주요 책임:

- 지원 문의 생성

### 5.20 `wishraw`

위시 원본 저장 영역이다.

구조:

```text
wishraw/
├─ entity
└─ repository
```

주요 책임:

- idempotency key 기반 원본 요청 저장
- 처리 상태 추적

핵심 포인트:

- `WishRaw`는 수신 원본을 보존하는 역할을 한다.
- `processedWishId`, `status` 같은 필드로 처리 결과를 추적한다.

### 5.21 `wishingest`

위시 유입 전용 패키지다.

구조:

```text
wishingest/
├─ consumer
├─ controller
├─ dto
└─ service
```

주요 책임:

- `Idempotency-Key`를 받는 ingest API 제공
- `wishraw` 저장
- 위시 생성 위임
- raw 이벤트 소비자 보유

읽을 때 주의할 점:

- 현재 코드상 `WishIngestService`는 raw를 저장한 뒤 바로 `WishService`를 호출해 실제 위시를 생성한다.
- 동시에 `WishRawCreatedConsumer`와 `WishRawProcessorService`도 존재한다.
- 즉, 이 영역은 비동기 ingest 설계의 흔적과 현재 동작이 혼재한 과도기적 구간으로 읽는 것이 안전하다.

### 5.22 `analysis`

분석/실험성 코드 패키지다.

현재 확인되는 하위 구조:

```text
analysis/
├─ counting
└─ grouping
```

주요 역할:

- 유저/타깃 키워드 누적치와 랭킹용 보조 엔티티/API
- 키워드 그룹핑 관련 엔티티

---

## 6. 핵심 요청/이벤트 흐름

이 프로젝트를 이해할 때 가장 중요한 부분이다.

### 6.1 일반 위시 생성 흐름 (`TARGET` 대상)

대략적인 흐름은 다음과 같다.

```text
클라이언트
  -> WishController
  -> WishServiceImpl#createWish
  -> TargetService#getOrCreateTargetId
  -> Wish 저장
  -> Moderation 검사
  -> ACTIVE 이면 Stats Projection 반영
  -> Outbox 에 WISH_CREATED 저장
  -> OutboxPublisher 가 Kafka 발행
  -> Realtime/Keyword 등 후속 consumer 실행
```

주요 특징:

- 대상(Target)은 이름 + 카테고리 기준으로 자동 생성될 수 있다.
- 모더레이션에 걸리면 상태가 `HIDDEN`이 될 수 있다.
- 정상 생성 건만 통계/이벤트 후속 흐름으로 이어진다.

### 6.2 링크 기반 위시 생성 흐름 (`USER` 대상)

```text
클라이언트
  -> /api/v1/wishes/share/{token}
  -> WishServiceImpl#createWishByLink
  -> ShareLink 조회 및 만료/활성 검증
  -> 본인에게 보내는지 검사
  -> 익명 허용 여부 검사
  -> Wish 저장
  -> Moderation 검사
  -> ACTIVE 이면 Stats Projection 반영
```

주요 특징:

- `ShareLink`는 이벤트 종료 시각 기준 만료된다.
- 수신 사용자 본인은 자기 자신에게 위시를 보낼 수 없다.
- 수신 사용자가 익명 위시를 허용하지 않으면 로그인 여부가 중요해진다.

### 6.3 Ingest API 흐름

`/api/v1/wishes/ingest`는 일반 생성 API와 별도로 idempotent 유입을 처리한다.

```text
클라이언트
  -> WishIngestController
  -> Idempotency-Key 검사
  -> WishRaw 저장
  -> 기존 key 있으면 기존 결과 재사용
  -> 없으면 WishService 호출로 실제 위시 생성
  -> WishRaw 에 processedWishId 기록
```

핵심 포인트:

- 중복 요청 방지가 중요하다.
- ingest 계층은 raw 보존과 처리 이력 관리라는 의미가 있다.
- 현재 구현은 완전 비동기 큐 기반이라기보다 "중복 방지 + 원본 저장 + 즉시 처리" 성격이 더 강하다.

### 6.4 Outbox 기반 이벤트 발행 흐름

```text
도메인 서비스
  -> OutboxEvent 저장
  -> OutboxPublisher 스케줄러 실행
  -> Kafka topic 발행
  -> 성공 시 SENT
  -> 실패 시 backoff 후 retry
```

이 패턴을 이해해야 하는 이유:

- 위시 저장과 Kafka 발행을 분리해서 트랜잭션 안정성을 확보하려는 목적이다.
- 실시간/키워드/임베딩 흐름은 Outbox를 통해 연결된다.

### 6.5 키워드 및 임베딩 파이프라인

```text
wish.created
  -> WishCreatedKeywordConsumer
  -> LLM 으로 키워드 추출
  -> Keyword / WishKeyword 저장
  -> WISH_KEYWORDS_EXTRACTED outbox 저장
  -> Kafka 발행
  -> WishKeywordsExtractedEmbeddingConsumer
  -> Embedding 생성 및 저장
```

핵심 포인트:

- 키워드 추출은 단순 형태소 분석만이 아니라 LLM 호출을 사용한다.
- 임베딩은 별도 consumer에서 후속 처리된다.
- `common.ai.llm`, `common.ai.embedding`, `keyword` 세 패키지를 함께 봐야 한다.

### 6.6 실시간 SSE 흐름

```text
클라이언트
  -> /api/v1/wishes/stream
  -> RealtimeWishService.connect
  -> emitter 등록 + presence 등록
  -> heartbeat / participant-count 주기 전송

Kafka wish.created
  -> RealtimeWishCreatedConsumer
  -> RealtimeWishService.broadcast
  -> SSE 로 wish-created 이벤트 전송
```

핵심 포인트:

- 실시간 기능은 DB polling보다 Kafka 이벤트 브로드캐스트 중심으로 읽는 것이 맞다.
- 연결 수 추적과 이벤트 전파는 별개의 책임으로 분리되어 있다.

### 6.7 통계 반영 흐름

```text
Wish ACTIVE 생성
  -> WishStatsProjectionService.recordWishActivated
  -> wish_stats_source / hourly / total / target_stats 반영
  -> WishActivatedRedisStatsEvent 발행
  -> AFTER_COMMIT listener 실행
  -> StatsAggregationService 가 Redis 집계 반영
  -> StatsController / StatsProjectionController 에서 조회
```

핵심 포인트:

- DB projection과 Redis read model이 함께 사용된다.
- Redis는 실시간성, DB projection은 축별 분석성에 가깝다.
- 통계를 손대면 서비스뿐 아니라 SQL 마이그레이션 파일도 같이 확인해야 한다.

---

## 7. 공개 API 축 정리

여기서는 전체 endpoint를 전부 나열하지 않고, 기능군별 진입점을 정리한다.

### 7.1 인증/계정

- `POST /api/v1/auth/login`
  - `DefaultAuthenticationFilter`가 처리
- `POST /api/v1/auth/token/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/signup`
- `GET /api/v1/auth/email/check`
- `DELETE /api/v1/auth/delete`
- `GET /api/v1/login/google/callback`
- `GET /api/v1/login/kakao/callback`
- `GET /api/v1/login/naver/callback`

### 7.2 위시

- `GET /api/v1/wishes`
- `POST /api/v1/wishes`
- `POST /api/v1/wishes/share/{token}`
- `GET /api/v1/wishes/{wishId}`
- `PATCH /api/v1/wishes/{wishId}/status`
- `GET /api/v1/wishes/realtime`
- `GET /api/v1/users/me/sentWishes`
- `GET /api/v1/users/me/inbox`
- `POST /api/v1/wishes/ingest`
- `GET /api/v1/wishes/stream`

### 7.3 타깃/카테고리/국가

- `GET /api/v1/categories`
- `GET /api/v1/categories/{categoryId}`
- `POST /api/v1/wishes/targets`
- `GET /api/v1/wishes/targets/{targetId}`
- `GET /api/v1/wishes/targets`
- `GET /api/v1/wishes/targets/suggest`
- `GET /api/v1/country`
- `GET /api/v1/country/list`
- `GET /api/v1/country/{countryId}`

### 7.4 이벤트/공유 링크

- `POST /api/v1/events`
- `GET /api/v1/events`
- `GET /api/v1/events/{eventId}`
- `PATCH /api/v1/events/{eventId}`
- `DELETE /api/v1/events/{eventId}`
- `POST /api/v1/events/{eventId}/share-links`
- `GET /api/v1/events/share-links/{token}`

### 7.5 신고/문의

- `POST /api/v1/wishes/{wishId}/reports`
- `GET /api/v1/support/reports/{reportId}`
- `GET /api/v1/admin/reports/{reportId}`
- `POST /api/v1/support/inquiries`

### 7.6 통계

- `GET /api/v1/stats/overview`
- `GET /api/v1/stats/timeline`
- `GET /api/v1/stats/projection/hourly`
- `GET /api/v1/stats/projection/countries`
- `GET /api/v1/stats/projection/categories`
- `GET /api/v1/stats/projection/targets`

---

## 8. 인증/보안 구조에서 꼭 알아둘 점

`SecurityConfig`를 보면 다음 특징이 있다.

- 로그인은 컨트롤러가 아니라 필터 기반이다.
- JWT 인증 필터와 예외 필터가 별도로 존재한다.
- 일부 API는 `permitAll`로 열려 있다.
- 통계 API는 공개되어 있다.
- 문의 API도 공개되어 있다.
- 공유 링크 조회, 이벤트 조회, 일부 위시 조회는 공개 경로다.

특히 주의할 점:

- `/api/v1/wishes/**` 관련 규칙은 꽤 넓게 열려 있으므로, 보안 변경 작업 시 `WishController`만 보지 말고 `SecurityConfig`를 반드시 같이 봐야 한다.
- refresh token은 HTTP-only cookie로 내려간다.
- Access Token은 응답 body로 반환된다.

---

## 9. 설정 파일과 운영/개발 인프라

### 9.1 `src/main/resources`

주요 설정 파일:

- `application.properties`
- `application-dev.properties`
- `application-prod.properties`
- `application-test.properties`

핵심 설정 포인트:

- 기본 active profile은 `dev`
- `.env` 파일 import 사용
- PostgreSQL datasource
- Redis host/port
- Kafka bootstrap server
- JWT secret 및 만료 시간
- 메일 SMTP
- GMS base URL
- 모더레이션 서비스 URL
- Prometheus/Actuator 노출

### 9.2 Docker / Compose

`docker-compose-dev.yml` 기준 개발용으로 다음 서비스 구성이 보인다.

- PostgreSQL (`pgvector/pgvector:pg16`)
- Redis
- Kafka

즉, 이 저장소는 로컬 개발에서도 Postgres, Redis, Kafka를 함께 띄우는 구조를 전제로 한다.

### 9.3 DB 스키마/마이그레이션

`docker/postgres` 구조는 꽤 중요하다.

- `initdb/`
  - 초기 DB 부트스트랩 SQL
- `migration/`
  - 운영 중 구조 변경용 SQL
- `manual/`
  - backfill, verify, seed 등 수동 실행 SQL

통계 관련 작업 시 특히 같이 봐야 할 파일:

- `docker/postgres/migration/2026-03-22_wish_stats_mvp_tables.sql`
- `docker/postgres/migration/2026-03-23_stats_projection_recipient_hourly.sql`
- `docker/postgres/migration/2026-03-25_wish_live_counter_stats_total_tables.sql`

---

## 10. 테스트 구조

현재 테스트는 특정 패키지에 더 집중되어 있다.

상대적으로 테스트가 많은 영역:

- `wish`
- `target`
- `stats`
- `global`
- `moderation`

테스트가 존재하는 주요 축:

- 인증
- 위시 서비스/컨트롤러
- 타깃 서비스/컨트롤러
- 통계 서비스
- 메일 서비스
- 키워드/LLM/Embedding integration
- ingest 서비스

작업 시 원칙:

- 기능 변경 시 해당 패키지의 테스트뿐 아니라 연결 패키지 테스트도 같이 확인한다.
- 예를 들어 위시 생성 변경은 `wish`만 볼 일이 아니라 `stats`, `moderation`, `keyword`, `realtime`까지 영향 가능성이 있다.

---

## 11. 실제 작업할 때 추천 탐색 순서

AI든 사람이든 이 순서로 읽으면 효율이 좋다.

### 11.1 위시 생성/조회 관련 작업

1. `wish/controller/WishController.java`
2. `wish/service/WishServiceImpl.java`
3. `target/service/TargetServiceImpl.java`
4. `moderation/service/*`
5. `stats/service/WishStatsProjectionService.java`
6. `outbox/*`
7. `keyword/consumer/*`, `realtime/consumer/*`

### 11.2 인증/로그인 관련 작업

1. `global/config/SecurityConfig.java`
2. `global/auth/DefaultAuthenticationFilter.java`
3. `global/auth/jwt/*`
4. `global/auth/controller/AuthController.java`
5. `global/auth/service/*`
6. `user/service/UserServiceImpl.java`

### 11.3 공유 링크 기반 위시 관련 작업

1. `sharelink/controller/ShareLinkController.java`
2. `sharelink/service/ShareLinkServiceImpl.java`
3. `wish/service/WishServiceImpl.java`
4. `user/entity/User.java`

### 11.4 통계 작업

1. `stats/controller/*`
2. `stats/service/StatsQueryService.java`
3. `stats/service/StatsProjectionQueryService.java`
4. `stats/service/WishStatsProjectionService.java`
5. `stats/service/StatsAggregationService.java`
6. `docker/postgres/migration/*`

### 11.5 키워드/AI 관련 작업

1. `keyword/consumer/*`
2. `keyword/service/*`
3. `common/ai/llm/*`
4. `common/ai/embedding/*`
5. `keyword/entity/*`

### 11.6 Ingest 관련 작업

1. `wishingest/controller/WishIngestController.java`
2. `wishingest/service/WishIngestService.java`
3. `wishraw/entity/WishRaw.java`
4. `wishingest/consumer/WishRawCreatedConsumer.java`
5. `wishingest/service/WishRawProcessorService.java`

---

## 12. AI 에이전트용 작업 원칙

이 문서를 AI가 읽는 경우 특히 다음 원칙을 지키는 것이 좋다.

### 12.1 수정 범위를 좁게 잡지 말 것

예를 들어 `WishServiceImpl`만 수정해도 실제 영향 범위는 다음으로 퍼질 수 있다.

- 통계
- 실시간 SSE
- 키워드 추출
- 임베딩
- 신고/모더레이션
- 보안 규칙

즉, 컨트롤러 하나만 고치고 끝났다고 판단하면 오판일 가능성이 높다.

### 12.2 설정과 SQL을 같이 볼 것

통계, Redis, Kafka, outbox, share link, 모더레이션 관련 변경은 자바 코드만 보면 부족할 수 있다.

함께 확인할 것:

- `application-*.properties`
- `docker/postgres/migration/*`
- `docs/*`
- `scripts/*`

### 12.3 인증은 필터와 컨트롤러를 같이 볼 것

로그인 로직은 컨트롤러가 아니라 필터에서 처리된다. 인증 관련 수정 시 아래 둘을 분리해서 읽어야 한다.

- 필터 기반 로그인 처리
- 컨트롤러 기반 토큰/회원 관련 처리

### 12.4 비동기 흐름은 producer와 consumer를 동시에 볼 것

Kafka/Outbox 관련 수정은 다음 쌍으로 읽어야 한다.

- producer 서비스
- outbox 저장
- outbox publisher
- consumer
- 후속 서비스

### 12.5 과도기적 구조를 감안할 것

특히 `wishingest`는 현재 동작과 과거/미래 설계 흔적이 섞여 있다. 이 영역은 "이상적인 설계"를 추정하지 말고 현재 실제 호출 경로를 확인한 뒤 수정해야 한다.

---

## 13. 이 프로젝트를 처음 보는 사람에게 추천하는 첫 읽기 순서

시간이 10분뿐이라면 아래 순서를 추천한다.

1. `pom.xml`
2. `src/main/resources/application.properties`
3. `src/main/java/com/star/wishhourbe/WishHourBeApplication.java`
4. `src/main/java/com/star/wishhourbe/global/config/SecurityConfig.java`
5. `src/main/java/com/star/wishhourbe/wish/service/WishServiceImpl.java`
6. `src/main/java/com/star/wishhourbe/stats/service/WishStatsProjectionService.java`
7. `src/main/java/com/star/wishhourbe/outbox/publisher/OutboxPublisher.java`
8. `src/main/java/com/star/wishhourbe/keyword/consumer/WishCreatedKeywordConsumer.java`
9. `src/main/java/com/star/wishhourbe/realtime/service/RealtimeWishService.java`

이 9개만 읽어도 이 프로젝트의 뼈대를 거의 파악할 수 있다.

---

## 14. 마무리 요약

`WishHourBE`는 패키지 수가 많은 편이지만, 핵심 축은 분명하다.

- 도메인의 중심은 `wish`
- 인증 진입점은 `global`
- 공유 링크 기반 사용자 간 전달은 `sharelink`
- 실시간/통계/AI 후처리의 시작점은 `outbox`
- 키워드/임베딩은 `keyword + common.ai`
- 실시간 브로드캐스트는 `realtime`
- 집계/분석은 `stats`

이 프로젝트를 작업할 때 가장 실수가 많이 나는 지점은 "한 패키지 안에서만 문제를 해결하려는 것"이다. 실제로는 위시 생성 하나가 통계, SSE, Kafka, 모더레이션, 타깃 생성, 공유 링크 정책까지 연결된다.

따라서 수정 전에는 항상 다음 질문을 먼저 하는 것이 좋다.

- 이 변경이 위시 생성 흐름에 닿는가?
- 이벤트 발행이나 consumer에 영향이 있는가?
- 통계/실시간 반영이 같이 바뀌어야 하는가?
- `SecurityConfig`도 같이 봐야 하는가?
- SQL 또는 설정 파일도 수정해야 하는가?

이 체크리스트만 지켜도 저장소 파악과 변경 품질이 크게 좋아진다.
