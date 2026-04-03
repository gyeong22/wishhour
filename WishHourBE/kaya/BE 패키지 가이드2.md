# WishHourBE 패키지 구조 가이드

이 문서는 `WishHourBE` 저장소를 실제 소스 기준으로 훑어본 뒤 정리한 구조 설명서다.

- 작성 기준일: 2026-03-30
- 확인 범위:
  - `pom.xml`
  - `src/main/java`
  - `src/main/resources`
  - `src/test/java`
  - `docker`
  - `scripts`
  - `docs`
- 목표:
  - AI가 아니라 사람이 읽어도 "이 패키지가 뭘 하는지", "어떤 때 여기부터 보면 되는지"를 빠르게 이해할 수 있게 만드는 것

## 1. 프로젝트 한 줄 요약

`WishHourBE`는 Spring Boot 기반의 위시(소원/응원 메시지) 백엔드다.  
핵심 기능은 다음 축으로 나뉜다.

- 위시 생성, 조회, 상태 변경
- 유저 대상 위시를 위한 공유 링크
- 회원가입, 로그인, JWT, 소셜 로그인
- 신고, 문의, 메일 인증
- 키워드 추출, 임베딩 생성, 욕설/유해성 판별
- 실시간 SSE 스트림
- Redis + Postgres 기반 통계 집계와 조회
- Kafka outbox 기반 비동기 후처리

## 2. 기술 스택과 런타임 성격

`pom.xml` 기준으로 보면 이 프로젝트는 다음 기술을 중심으로 움직인다.

- Java 17
- Spring Boot 3.5
- Spring Web
- Spring Data JPA
- Spring Security
- Redis
- Kafka
- PostgreSQL
- Spring Mail
- JWT (`jjwt`)
- pgvector / Hibernate Vector
- OpenKoreanText
- Actuator + Prometheus

즉, 이 프로젝트는 단순 CRUD 서버가 아니라 다음이 섞여 있는 구조다.

- 일반 REST API 서버
- 인증 서버
- 이벤트 기반 비동기 파이프라인
- 실시간 알림 서버
- 통계/분석 조회 서버
- AI/ML 연동 서버

## 3. 루트 디렉터리 구조

| 경로 | 역할 | 언제 보는가 |
| --- | --- | --- |
| `pom.xml` | 의존성, Java 버전, 빌드 설정 | 프로젝트 기술 스택을 빠르게 파악할 때 |
| `src/main/java` | 실제 애플리케이션 코드 | 대부분의 기능 분석은 여기서 시작한다 |
| `src/main/resources` | 프로필별 설정, 정적 리소스 | 환경 차이, 포트, DB, Redis, Kafka, OAuth 설정을 볼 때 |
| `src/test/java` | 테스트 코드 | 어떤 기능이 검증되고 있는지, 안전한 수정 범위를 볼 때 |
| `docker` | Postgres 초기화/마이그레이션 관련 파일 | 로컬/배포 DB 구조나 데이터 시드 방식을 이해할 때 |
| `scripts` | 수동 운영/마이그레이션 보조 스크립트 | DB 보정, 시드, 백필 작업 시 |
| `docs` | 기능 설계, API 계획, 운영 메모 | 코드 바깥의 의도와 배경을 볼 때 |
| `kaya` | 내부 작업 메모성 문서로 보이는 폴더 | 런타임 코드보다는 작업 흔적을 참고할 때 |
| `target` | Maven 빌드 산출물 | 보통 직접 읽을 필요는 없다 |
| `.env` | 로컬 환경 변수 파일 | 로컬 개발 환경 변수 확인 시 |
| `docker-compose*.yml` | 환경별 컨테이너 실행 구성 | 로컬/개발/운영 인프라 구성을 볼 때 |

## 4. 먼저 알아두면 좋은 구조 원칙

이 저장소는 도메인 패키지마다 비슷한 레이어를 반복해서 가진다.

- `controller`
  - HTTP 진입점
  - URL, 요청 파라미터, 인증 주체를 받아 서비스 호출
- `dto`
  - 요청/응답 모델
  - API 계약을 설명하는 파일들
- `service`
  - 실제 유스케이스 수행
  - 도메인 규칙과 흐름이 가장 많이 들어간다
- `entity`
  - JPA 엔티티
  - DB 테이블 구조를 소스에서 확인할 수 있다
- `repository`
  - DB 접근
  - 단순 조회 외에 JPQL/native query도 여기서 관리한다
- `consumer`
  - Kafka 메시지 소비자
  - 비동기 후처리 입구
- `config`
  - Spring Bean, 프로퍼티 바인딩 설정

즉, "이 기능이 어디서 시작되고 어디서 끝나는지"를 보려면 보통 아래 순서로 읽으면 된다.

1. `controller`
2. `service`
3. `repository`
4. `entity`
5. 필요하면 `consumer`, `config`, `resources`

## 5. 전체 Java 패키지 맵

최상위 패키지는 `com.star.wishhourbe` 하나고, 그 아래에 다음 도메인이 있다.

```text
com.star.wishhourbe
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

파일 수 기준으로 보면 중심축은 대략 이렇다.

| 패키지 | 파일 수 | 한 줄 설명 |
| --- | ---: | --- |
| `stats` | 34 | 위시 집계와 조회용 projection/read model |
| `analysis` | 27 | 통계/분석용 추가 집계 모델과 랭킹 |
| `wish` | 25 | 핵심 위시 도메인 |
| `global` | 19 | 인증/보안/전역 설정 |
| `common` | 17 | 공통 응답, 예외, 유틸, AI 공통 클라이언트 |
| `report` | 16 | 신고 기능 |
| `target` | 16 | 비유저 수신 대상 관리 |
| `user` | 12 | 로컬 사용자 계정과 프로필 |
| `keyword` | 12 | 키워드 추출, 저장, 임베딩 |
| `social` | 11 | 소셜 로그인 |
| `moderation` | 10 | 외부 유해성 판별 연동 |
| `event` | 9 | 이벤트(시즌/행사) 관리 |
| `outbox` | 9 | Kafka 발행용 outbox 패턴 |
| `realtime` | 9 | SSE 실시간 스트림과 접속자 수 관리 |
| `country` | 8 | 국가 정보와 헤더 기반 국가 판별 |
| `inquiry` | 8 | 문의 접수 |
| `mail` | 7 | 메일 인증과 비밀번호 재설정 코드 전송 |
| `sharelink` | 7 | 유저 대상 공유 링크 |
| `category` | 6 | 대상 카테고리 마스터 |
| `wishingest` | 6 | 멱등성 있는 위시 수집 입구 |
| `redis` | 3 | Redis 추상화 래퍼 |
| `wishraw` | 3 | 수집된 원본 위시 보관 |

## 6. 요청 흐름으로 이해하는 전체 구조

### 6.1 일반 위시 생성 흐름

비유저 대상 위시를 하나 작성하면 대체로 아래처럼 흐른다.

1. `wish.controller.WishController#createWish`
2. `wish.service.WishServiceImpl#createWish`
3. `target.service.TargetServiceImpl#getOrCreateTargetId`
4. `wish.repository.WishRepository` 저장
5. `moderation.service.ModerationServiceImpl`로 내용 판별
6. `stats.service.WishStatsProjectionService`로 DB projection 집계
7. `outbox.repository.OutboxEventRepository`에 `WISH_CREATED` 이벤트 적재
8. `outbox.publisher.OutboxPublisher`가 Kafka로 발행
9. 이후 비동기 소비자들이 각자 후처리
   - `keyword.consumer.WishCreatedKeywordConsumer`
   - `realtime.consumer.RealtimeWishCreatedConsumer`
   - `keyword.consumer.WishKeywordsExtractedEmbeddingConsumer`

즉, 위시 패키지가 중심이지만 실제로는 `target`, `moderation`, `stats`, `outbox`, `keyword`, `realtime`까지 이어지는 파이프라인이다.

### 6.2 유저 대상 위시 생성 흐름

유저에게 직접 위시를 보내는 경우는 공유 링크가 앞단에 하나 더 들어간다.

1. `sharelink.controller.ShareLinkController`에서 링크 생성
2. 링크 토큰을 프론트가 보유
3. `wish.controller.WishController#createWishByLink`
4. `wish.service.WishServiceImpl#createWishByLink`
5. `sharelink.repository.ShareLinkRepository`로 링크 검증
6. `user.repository.UserRepository`로 수신 유저 확인
7. 위시 저장 후 통계 반영

즉, `sharelink`는 독립 기능이 아니라 "USER 타입 수신자 위시"를 가능하게 해 주는 보조 도메인이다.

### 6.3 인증 흐름

일반 로그인은 컨트롤러가 아니라 Spring Security 필터 체인에서 시작한다.

1. `global.config.SecurityConfig`
2. `global.auth.DefaultAuthenticationFilter`
3. `global.auth.UserDetailsServiceImpl`
4. 로그인 성공 시 `JwtUtil`로 토큰 생성
5. `RefreshTokenService`가 Redis에 refresh token 저장
6. 이후 모든 요청은 `JwtAuthenticationFilter`에서 access token 검사
7. 로그아웃 시 `TokenBlacklistService`가 access token을 블랙리스트에 올림

즉, 로그인/로그아웃 흐름을 읽을 때는 `AuthController`보다 필터 체인을 먼저 보는 편이 맞다.

### 6.4 통계 흐름

이 프로젝트의 통계는 한 가지 저장소로 끝나지 않고, DB projection과 Redis 보조 집계를 같이 쓴다.

- Postgres projection 테이블
  - 이벤트/국가/카테고리/타겟 축의 기준 집계
  - `WishStatsProjectionService`
  - `WishLiveCounter`, `WishStatsSource`, `WishStatsHourly`, `WishStatsTotal`, `WishStatsTarget`
- Redis 시간 버킷/보조 카운터
  - commit 이후 빠르게 반응해야 하는 시간축 데이터
  - `WishStatsRedisAfterCommitService`
  - `StatsAggregationService`
- 조회 서비스
  - `StatsQueryService`
    - overview는 `wish_live_counter` 테이블
    - timeline은 Redis 시간 버킷
  - `StatsProjectionQueryService`
    - 국가/카테고리/타겟 분포는 projection 테이블

즉, "통계"라는 한 단어 아래에 DB 집계와 Redis 집계가 섞여 있다.

## 7. 패키지별 상세 설명

### 7.1 루트 애플리케이션 패키지

#### `com.star.wishhourbe`

- 역할:
  - Spring Boot 시작점
  - JPA Auditing 활성화
  - 스케줄링 활성화
- 언제 보는가:
  - 앱 전체 라이프사이클, 공통 기능 활성화 여부를 확인할 때
- 핵심 파일:
  - `WishHourBeApplication`

### 7.2 공통/전역 인프라

#### `com.star.wishhourbe.global`

- 역할:
  - 보안과 인증, 외부 클라이언트용 설정을 모은 전역 인프라 패키지
- 언제 보는가:
  - 인증이 왜 막혔는지
  - 어떤 URL이 공개/보호 상태인지
  - JWT가 어디서 생성/검사되는지
  - GMS/Moderation RestTemplate이 어디서 만들어지는지 볼 때
- 하위 패키지:
  - `config`
  - `auth`
  - `auth.controller`
  - `auth.jwt`
  - `auth.request`
  - `auth.response`
  - `auth.service`
- 핵심 파일:
  - `config/SecurityConfig`
    - 보안 정책의 중심
    - CORS, stateless session, permitAll 경로, 필터 체인을 설정한다
  - `config/CorsConfig`
    - 허용 Origin, 헤더, 메서드를 정의한다
  - `config/GmsConfig`
    - GMS(OpenAI 호환) 호출용 `RestTemplate` 생성
  - `config/ModerationConfig`
    - moderation 서버 호출용 `RestTemplate` 생성
  - `auth/DefaultAuthenticationFilter`
    - `/api/v1/auth/login` 요청을 가로채 로그인 처리
  - `auth/jwt/JwtAuthenticationFilter`
    - 매 요청의 access token 검사
  - `auth/jwt/JwtExceptionFilter`
    - JWT 관련 예외를 JSON 응답으로 변환
  - `auth/jwt/JwtUtil`
    - access/refresh token 생성, 검증, 만료 시간 계산
  - `auth/service/AuthService`
    - refresh token으로 access token 재발급, 로그아웃 처리
  - `auth/service/RefreshTokenService`
    - Redis에 refresh token 저장/조회/삭제
  - `auth/service/TokenBlacklistService`
    - 로그아웃된 access token 블랙리스트 관리
  - `auth/UserDetailsServiceImpl`
    - `user` 패키지의 `UserRepository`를 이용해 인증 대상 로딩
- 구조 특징:
  - 일반 로그인은 `AuthController`가 아니라 필터 기반이다
  - refresh token은 HTTP-only cookie, access token은 응답 바디/헤더 기반 흐름이다
  - 공개 API가 많기 때문에 URL 공개 범위는 `SecurityConfig`를 반드시 기준으로 봐야 한다

#### `com.star.wishhourbe.common`

- 역할:
  - 프로젝트 전반에서 재사용하는 공통 레이어
- 언제 보는가:
  - 예외 응답 형식
  - 공통 응답 wrapper
  - 베이스 엔티티
  - 외부 AI 클라이언트
  - 해시/국가 헤더 유틸이 필요할 때
- 하위 패키지:
  - `ai.embedding.client`
  - `ai.embedding.dto`
  - `ai.embedding.service`
  - `ai.llm.client`
  - `ai.llm.dto`
  - `entity`
  - `exception`
  - `response`
  - `util`
- 핵심 파일:
  - `entity/BaseEntity`
    - 거의 모든 엔티티의 공통 PK, 생성/수정 시간 제공
  - `exception/ErrorCode`
    - 서비스 전반의 표준 오류 코드 모음
  - `exception/GlobalExceptionHandler`
    - `CustomException`, validation 예외, 메일 예외를 공통 응답으로 변환
  - `response/ApiResponse`
    - 성공/실패 JSON 포맷 통일
  - `response/OffsetPageResponse`, `CursorPageResponse`
    - 페이지 응답 형식 통일
  - `ai/llm/client/LlmClientImpl`
    - GMS 경유 LLM 채팅 호출
  - `ai/embedding/client/EmbeddingClientImpl`
    - GMS 경유 embedding 호출
  - `ai/embedding/service/EmbeddingServiceImpl`
    - embedding 결과에 content hash를 붙여 관리
  - `util/ContentHashUtil`
    - 텍스트 해시 생성
  - `util/GeoUtils`
    - `CF-IPCountry` 헤더 간단 추출
- 구조 특징:
  - AI 관련 코드를 `common.ai` 아래에 모아둔 것은 "비즈니스 도메인보다 공통 인프라"로 취급한다는 뜻이다

#### `com.star.wishhourbe.redis`

- 역할:
  - Redis를 여러 도메인에서 공통적으로 쓰기 위한 얇은 래퍼
- 언제 보는가:
  - 메일 인증 코드, 토큰, presence, 통계 키를 Redis에 어떻게 저장하는지 볼 때
- 하위 패키지:
  - `config`
  - `service`
  - `template`
- 핵심 파일:
  - `service/RedisService`
    - 문자열, set, hash, sorted set 조작용 공통 API
  - `template/RedisValueTemplate`
    - `StringRedisTemplate`를 감싼 실제 구현
  - `config/RedisConfig`
    - 현재는 빈 클래스지만 Redis 설정 확장 지점 역할
- 구조 특징:
  - 도메인 서비스가 `StringRedisTemplate`를 직접 만지지 않게 해 둔 패키지다

### 7.3 사용자와 인증 관련 도메인

#### `com.star.wishhourbe.user`

- 역할:
  - 로컬 사용자 계정과 프로필 관리
- 언제 보는가:
  - 회원가입 이후 사용자 정보가 어디 저장되는지
  - 프로필 수정, 비밀번호 변경/재설정이 어디서 처리되는지 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/User`
    - 이메일, 비밀번호, 닉네임, 역할, 익명 위시 허용 여부 저장
  - `entity/Role`
    - `USER`, `ADMIN`
  - `controller/UserController`
    - 내 정보 조회/수정, 비밀번호 변경, 특정 유저 조회, 비밀번호 재설정
  - `service/UserServiceImpl`
    - 회원가입, 이메일 중복 확인, 탈퇴, 정보 수정 로직
  - `repository/UserRepository`
    - 이메일 조회, 존재 여부 확인, ID 기반 조회
- 구조 특징:
  - 로그인 처리는 `global.auth`에 있고, 유저 CRUD 성격은 `user`에 있다
  - `allowAnonymousWish`는 공유 링크를 통한 유저 대상 위시 허용 정책과 연결된다

#### `com.star.wishhourbe.social`

- 역할:
  - 카카오, 네이버, 구글 OAuth 콜백 처리와 내부 사용자 연결
- 언제 보는가:
  - 소셜 로그인 후 왜 로컬 유저가 생기는지
  - provider별 callback 흐름이 어떻게 다른지 볼 때
- 하위 패키지:
  - `entity`
  - `repository`
  - `service`
  - `google.controller`
  - `google.service`
  - `kakao.controller`
  - `kakao.service`
  - `naver.controller`
  - `naver.dto`
  - `naver.service`
- 핵심 파일:
  - `service/SocialLoginService`
    - provider user id 기준으로 기존 유저를 찾거나 새 로컬 유저를 만든다
  - `entity/UserSocial`
    - 로컬 유저와 소셜 계정 매핑 테이블
  - `entity/Provider`
    - `KAKAO`, `NAVER`, `GOOGLE`
  - 각 provider별 `*Service`
    - 외부 OAuth 토큰 교환과 사용자 정보 조회 담당
  - 각 provider별 `*Controller`
    - callback endpoint 처리
    - refresh token cookie 설정 후 프론트로 redirect
- 구조 특징:
  - 일반 로그인과 달리 소셜 로그인은 callback controller에서 refresh token cookie를 심고 프론트로 넘긴다
  - 소셜 유저는 이메일이 없을 경우 내부용 가상 이메일을 생성한다

### 7.4 기준 정보와 메타 데이터

#### `com.star.wishhourbe.country`

- 역할:
  - 국가 메타 데이터와 국가 판별 API
- 언제 보는가:
  - 국가 코드를 어떤 방식으로 `country_id`로 바꾸는지
  - 통계 화면에서 국가명 매핑이 어디서 오는지 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `enumtype`
  - `repository`
  - `service`
- 핵심 파일:
  - `service/CountryInfoService`
    - `CF-IPCountry` 헤더 -> `country` 테이블 row -> 응답 DTO 변환
  - `controller/CountryInfoController`
    - 현재 국가, 국가 ID, 국가 목록, 국가 단건 조회 제공
  - `entity/Country`
    - `country` 테이블 매핑
  - `repository/CountryRepository`
    - `country_code` 기준 조회
  - `enumtype/CountryCode`
    - 국가 코드 enum 사전
  - `controller/ExampleController`
    - 국가 헤더 기반 분기 예시용 샘플 컨트롤러
- 구조 특징:
  - 국가 서브시스템은 잘 분리돼 있지만, 현재 `WishServiceImpl` 내부에는 `countryId = 410L` 하드코딩이 남아 있다
  - 즉 "국가 패키지는 존재하지만 위시 생성 전 구간이 아직 완전히 연결된 상태는 아님"을 알아두는 것이 좋다

#### `com.star.wishhourbe.category`

- 역할:
  - 대상 카테고리 마스터 테이블 접근
- 언제 보는가:
  - 타겟 분류명이나 통계 카테고리명을 확인할 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Category`
    - `category` 테이블 매핑
  - `service/CategoryServiceImpl`
    - 카테고리 목록/단건 조회
  - `controller/CategoryController`
    - 공개 카테고리 API
- 구조 특징:
  - 자체 비즈니스보다는 메타 데이터 공급자 성격이 강하다

#### `com.star.wishhourbe.event`

- 역할:
  - 시즌/행사 단위의 이벤트 관리
- 언제 보는가:
  - 위시가 어떤 이벤트에 귀속되는지
  - 공유 링크 만료 시점이 어디서 오는지 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Event`
    - 이름, 연도, 시작/종료 시각 저장
  - `service/EventServiceImpl`
    - 생성, 수정, 삭제, 목록, 단건 조회
    - `active` 여부를 현재 시간과 이벤트 기간으로 계산
  - `controller/EventController`
    - 이벤트 CRUD API
- 구조 특징:
  - 여러 도메인이 `eventId`를 기준으로 묶인다
  - 통계도 이벤트 단위로 조회하는 경우가 많다

### 7.5 핵심 비즈니스 도메인

#### `com.star.wishhourbe.target`

- 역할:
  - 비유저 수신 대상 관리
  - 예: 사람, 동물, 자연물, 팀, 개념 등
- 언제 보는가:
  - "누구/무엇에게 보내는 위시인가"가 유저가 아닌 경우
  - 타겟 검색, 자동완성, 생성 정책을 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Target`
    - 실제 수신 대상
    - `name`, `categoryId` 기반
  - `entity/TargetAlias`
    - 동일 대상을 다른 표기로 찾기 위한 alias
  - `entity/TargetCategoryCode`
    - 카테고리 enum 정의
  - `service/TargetServiceImpl`
    - 생성, 수정, 삭제, 검색, suggestion, `getOrCreateTargetId`
  - `repository/TargetRepository`
    - prefix 검색, trigram 기반 suggestion, `(name, categoryId)` 조회
  - `controller/TargetController`
    - 대상 CRUD 및 검색 API
- 구조 특징:
  - 위시 생성 시 `WishServiceImpl`이 직접 `TargetService#getOrCreateTargetId`를 호출한다
  - `TargetCategoryCode` enum이 있지만 실제 저장은 `categoryId` 숫자 축에 더 가깝다
  - 현재 공개 `suggest`는 `TargetRepository#suggest` 기준으로 `target.name`에 직접 붙는 trigram/similarity 조회다
  - `TargetAlias`는 구조상 준비돼 있지만 현재 핵심 흐름의 중심은 아니다

#### `com.star.wishhourbe.sharelink`

- 역할:
  - 유저 대상 위시를 보내기 위한 토큰 링크 생성/조회
- 언제 보는가:
  - "특정 유저에게 익명/링크 기반으로 위시를 보내는 기능"을 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/ShareLink`
    - token, 만료 시각, 활성 여부, userId, eventId 저장
  - `service/ShareLinkServiceImpl`
    - `(userId, eventId)` 조합당 링크 하나 보장
    - 없으면 새 토큰 생성
  - `controller/ShareLinkController`
    - 링크 생성과 토큰 조회 API 제공
- 구조 특징:
  - 링크 만료 시점은 `event.endsAt`를 따른다
  - 생성 URL과 실제 공개 URL이 분리되어 있어서 프론트 라우트(`/w/{token}`)에 맞춘다

#### `com.star.wishhourbe.wish`

- 역할:
  - 프로젝트의 핵심 도메인
  - 위시 생성, 조회, 상태 변경, 실시간 목록 조회
- 언제 보는가:
  - 서비스의 본질적인 기능을 이해할 때 가장 먼저 봐야 하는 패키지
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Wish`
    - 위시 본체
    - 작성자, 국가, 닉네임, 내용, 상태, 수신자 타입, 링크/이벤트 정보 저장
  - `entity/WishKeyword`
    - 위시와 키워드의 연결 테이블
  - `entity/WishStatus`
    - `ACTIVE`, `HIDDEN`, `DELETED`, `REPORTED`
  - `entity/RecipientType`
    - `USER`, `TARGET`
  - `controller/WishController`
    - 공개 위시 검색/상세, 위시 생성, 링크 기반 위시 생성, 상태 변경, 실시간 리스트
  - `controller/UserWishController`
    - 내가 보낸 위시, 받은 위시 조회
  - `service/WishServiceImpl`
    - 사실상 전체 위시 유스케이스의 중심
  - `repository/WishRepository`
    - 검색, sent/inbox 조회, 실시간 최신 목록 조회
- `WishServiceImpl`에서 실제로 하는 일:
  - 요청 검증
  - 타겟 ID 확보
  - `Wish` 저장
  - moderation 호출
  - 조건에 따라 상태를 `HIDDEN`으로 변경
  - 통계 projection 반영
  - outbox 이벤트 적재
  - 링크 기반 유저 위시 생성 처리
  - 공개/비공개 권한 조건에 따라 상세 조회 제한
- 구조 특징:
  - 가장 중요한 오케스트레이션 서비스다
  - 위시 하나를 저장하는 동시에 `moderation`, `stats`, `outbox`, `target`, `sharelink`, `user`를 연결한다
  - 조회용 query는 아직 비교적 단순하고, TODO와 하드코딩이 일부 남아 있다

#### `com.star.wishhourbe.report`

- 역할:
  - 위시 신고
  - 신고 상세 조회
  - 관리자용 신고 확인
- 언제 보는가:
  - 어떤 조건에서 위시가 신고 상태가 되는지 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Report`
    - 신고 엔티티
  - `entity/ReportStatus`
    - `PENDING`, `REJECTED`, `ACCEPTED`
  - `entity/ReportReasonType`
    - 신고 사유 enum
  - `service/ReportServiceImpl`
    - 일반 사용자 신고 생성과 내 신고 상세 조회
  - `service/ReportAdminServiceImpl`
    - 관리자 관점 신고 상세 조회
  - `controller/ReportController`
    - 신고 생성, 내 신고 조회
  - `controller/ReportAdminController`
    - 관리자용 상세 조회
- 구조 특징:
  - 자기 글은 신고할 수 없다
  - 같은 유저가 같은 위시를 중복 신고할 수 없다
  - `RecipientType.USER` 위시는 바로 `REPORTED`
  - `RecipientType.TARGET` 위시는 신고 수 3건 이상일 때 `REPORTED`

#### `com.star.wishhourbe.inquiry`

- 역할:
  - 문의 접수
- 언제 보는가:
  - 고객센터 문의가 어디 저장되는지 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `entity/Inquiry`
    - 문의 내용, 유저 ID, 이메일, 상태 저장
  - `entity/InquiryStatus`
    - `PENDING`, `ANSWERED`
  - `service/InquiryServiceImpl`
    - 문의 생성
  - `controller/InquiryController`
    - 문의 접수 API
- 구조 특징:
  - 로그인 사용자도, 비로그인 사용자도 문의를 남길 수 있게 설계돼 있다

### 7.6 메일과 외부 판별 연동

#### `com.star.wishhourbe.mail`

- 역할:
  - 이메일 인증 코드와 비밀번호 재설정 코드 발송
- 언제 보는가:
  - 회원가입 메일 인증
  - 비밀번호 재설정 메일 인증 흐름을 볼 때
- 하위 패키지:
  - `config`
  - `dto`
  - `exception`
  - `service`
- 핵심 파일:
  - `MailController`
    - signup/password-reset 인증 코드 발송 및 확인 API
  - `service/MailService`
    - 메일 전송, Redis 코드 저장/검증, 재전송 쿨다운 처리
  - `config/SmtpMailProperties`
    - 발신 주소/이름 설정
  - `exception/MailSendException`
    - 메일 발송 실패 예외
- 구조 특징:
  - 인증 코드는 Redis에 저장한다
  - 회원가입 인증에는 재전송 cooldown이 있다
  - 비밀번호 재설정은 먼저 해당 이메일 유저가 존재해야 한다

#### `com.star.wishhourbe.moderation`

- 역할:
  - 외부 ML 서버를 통한 유해성/욕설 판별
- 언제 보는가:
  - 위시 생성 직후 왜 `HIDDEN`이 되는지 볼 때
  - moderation score가 어디 저장되는지 볼 때
- 하위 패키지:
  - `client`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `client/ModerationClient`
    - 외부 scoring 서버 HTTP 호출
  - `service/ModerationServiceImpl`
    - 단건/배치 점수 계산 후 결과를 DB에 저장
  - `entity/ModerationResult`
    - 위시별 moderation score 기록
- 구조 특징:
  - moderation 결과는 위시 저장 후 기록되고, 점수 자체도 DB에 남긴다

### 7.7 비동기 파이프라인과 AI 후처리

#### `com.star.wishhourbe.outbox`

- 역할:
  - DB에 적재한 이벤트를 나중에 Kafka로 안전하게 발행하는 outbox 패턴 구현
- 언제 보는가:
  - "왜 바로 Kafka에 보내지 않고 outbox 테이블을 쓰는가"를 이해할 때
  - 메시지 발행 실패 재시도 정책을 볼 때
- 하위 패키지:
  - `config`
  - `dto`
  - `entity`
  - `publisher`
  - `repository`
- 핵심 파일:
  - `entity/OutboxEvent`
    - 발행 대상 이벤트 저장
  - `entity/OutboxEventStatus`
    - `PENDING`, `SENT`, `FAILED`
  - `publisher/OutboxPublisher`
    - 스케줄링으로 `PENDING` 이벤트 조회 후 Kafka 발행
  - `repository/OutboxEventRepository`
    - `FOR UPDATE SKIP LOCKED` 기반 조회
  - `dto/WishCreatedEvent`, `WishRawCreatedEvent`, `WishKeywordsExtractedEvent`
    - Kafka payload 계약
- 구조 특징:
  - 발행 실패 시 backoff를 두고 재시도한다
  - 도메인 트랜잭션과 메시지 발행을 느슨하게 연결하기 위한 핵심 인프라다

#### `com.star.wishhourbe.wishraw`

- 역할:
  - 수집 단계의 원본 위시 저장소
- 언제 보는가:
  - 멱등성 키(`Idempotency-Key`)와 처리 상태를 추적할 때
- 하위 패키지:
  - `entity`
  - `repository`
- 핵심 파일:
  - `entity/WishRaw`
    - 원본 입력, 멱등성 키, 처리 결과 wish ID, 오류 저장
  - `entity/WishRawStatus`
    - `RECEIVED`, `PROCESSED`, `FAILED`
  - `repository/WishRawRepository`
    - 멱등성 키 조회, 비관락 조회

#### `com.star.wishhourbe.wishingest`

- 역할:
  - 멱등성 있는 위시 수집 입구
  - 원본 입력 저장 후 실제 위시 생성과 연결
- 언제 보는가:
  - 프론트가 바로 `wish` API를 때리는 대신 ingest API를 쓰는 이유를 볼 때
- 하위 패키지:
  - `controller`
  - `consumer`
  - `dto`
  - `service`
- 핵심 파일:
  - `controller/WishIngestController`
    - `Idempotency-Key`를 요구하는 위시 수집 API
  - `service/WishIngestService`
    - 멱등성 체크, `WishRaw` 저장, 실제 `WishService` 호출
  - `service/WishRawProcessorService`
    - 저장된 raw 위시를 다시 처리하는 서비스
  - `consumer/WishRawCreatedConsumer`
    - `WishRawCreatedEvent` 소비자
- 구조 특징:
  - 현재 구현은 `WishRaw`를 저장한 뒤 같은 트랜잭션 흐름 안에서 즉시 `WishService`를 호출해 처리한다
  - 동시에 Kafka 소비자 기반 재처리 구조도 준비돼 있다
  - 즉 "완전 비동기 전용"이라기보다는, 원본 기록 + 멱등성 + 향후 비동기 확장 지점을 함께 가진 패키지다

#### `com.star.wishhourbe.keyword`

- 역할:
  - 위시 내용에서 키워드를 추출하고 저장하며 임베딩까지 만든다
- 언제 보는가:
  - LLM이 실제 어디에 쓰이는지
  - pgvector가 어디에 연결되는지
  - 위시 생성 이후 어떤 AI 후처리가 일어나는지 볼 때
- 하위 패키지:
  - `consumer`
  - `dto`
  - `entity`
  - `repository`
  - `service`
- 핵심 파일:
  - `service/KeywordExtractionServiceImpl`
    - LLM 프롬프트를 만들어 핵심 키워드를 JSON으로 추출
  - `service/KeywordServiceImpl`
    - 키워드 저장, embedding 생성
  - `consumer/WishCreatedKeywordConsumer`
    - `WISH_CREATED` 이벤트를 받아 키워드 추출 후 `wish_keyword` 저장
  - `consumer/WishKeywordsExtractedEmbeddingConsumer`
    - 추출된 키워드들에 대한 embedding 생성
  - `entity/Keyword`
    - 키워드 마스터
  - `entity/KeywordEmbedding`
    - 키워드 벡터 저장
  - `repository/KeywordRepository`, `KeywordEmbeddingRepository`
- 구조 특징:
  - 위시 생성 직후의 핵심 AI 후처리 담당 패키지다
  - `keyword`는 텍스트 이해 결과이고, `analysis`는 그 결과를 더 분석용으로 가공한 층이라고 보면 된다

### 7.8 실시간과 통계

#### `com.star.wishhourbe.realtime`

- 역할:
  - SSE 기반 실시간 위시 이벤트 스트림
  - 채널 접속자 수(presence) 집계
- 언제 보는가:
  - 프론트에서 실시간 피드가 어떻게 전달되는지
  - 현재 접속자 수를 어떻게 세는지 볼 때
- 하위 패키지:
  - `consumer`
  - `controller`
  - `dto`
  - `presence`
  - `service`
  - `sse`
- 핵심 파일:
  - `controller/RealtimeWishController`
    - `/api/v1/wishes/stream` SSE endpoint
  - `service/RealtimeWishService`
    - emitter 연결, heartbeat, participant count 브로드캐스트
  - `consumer/RealtimeWishCreatedConsumer`
    - `WISH_CREATED` Kafka 이벤트를 받아 실시간 전송
  - `presence/RedisPresenceService`
    - Redis 기반 접속자 수 관리
  - `sse/EmitterManager`
    - 서버 메모리 내 SseEmitter 관리
- 구조 특징:
  - 실시간 위시 데이터는 DB polling이 아니라 Kafka 이벤트 기반으로 push한다
  - 접속자 수는 Redis TTL 키와 set을 함께 써서 계산한다

#### `com.star.wishhourbe.stats`

- 역할:
  - 위시 집계의 쓰기 모델과 읽기 모델을 담당하는 통계 패키지
- 언제 보는가:
  - 이벤트별 전체 위시 수, 시간대별 추이, 국가별 분포, 카테고리별 분포, 대상별 순위 등을 볼 때
- 하위 패키지:
  - `controller`
  - `dto`
  - `entity`
  - `event`
  - `redis`
  - `repository`
  - `service`
- 읽는 관점:
  - 쓰기 측면
    - `WishStatsProjectionService`
    - `WishStatsRedisAfterCommitService`
    - `StatsAggregationService`
  - 읽기 측면
    - `StatsQueryService`
    - `StatsProjectionQueryService`
- 핵심 파일:
  - `service/WishStatsProjectionService`
    - 위시 활성화 시 Postgres projection 테이블과 `wish_live_counter`를 갱신
  - `service/WishStatsRedisAfterCommitService`
    - DB commit 후 Redis 집계를 반영
  - `service/StatsAggregationService`
    - Redis 시간 버킷과 이벤트/국가 카운터 갱신
  - `service/StatsQueryService`
    - overview와 timeline 조회
    - overview는 `wish_live_counter`, timeline은 Redis 키를 사용
  - `service/StatsProjectionQueryService`
    - 국가/카테고리/타겟 축 통계 조회
  - `entity/WishStatsSource`
    - 원본 위시가 통계에 반영된 사실을 저장하는 source table
  - `entity/WishStatsHourly`
    - 시간대별 집계
  - `entity/WishStatsTotal`
    - 누적 집계
  - `entity/WishStatsTarget`
    - 타겟별 집계
  - `entity/WishLiveCounter`
    - overview 조회에 쓰이는 DB 카운터
  - `controller/StatsController`
    - overview, timeline, 간단 stats list
  - `controller/StatsProjectionController`
    - hourly, countries, categories, targets 조회
  - `controller/DevStatsController`
    - 내부 테스트용 수동 집계 endpoint
  - `redis/StatsRedisKeys`
    - Redis 키 네이밍 중앙화
- 구조 특징:
  - 이 패키지는 "DB projection 집계"와 "Redis 보조 집계"를 둘 다 가진다
  - 운영 읽기용 API는 projection 기반으로 점점 옮겨가는 중으로 보인다

#### `com.star.wishhourbe.analysis`

- 역할:
  - `stats`와 별도로 존재하는 분석/랭킹용 보조 패키지
- 언제 보는가:
  - 키워드 그룹, 유저 키워드 랭킹, 타겟 키워드 합계 같은 2차 분석 데이터가 필요할 때
- 하위 패키지:
  - `counting.controller`
  - `counting.dto`
  - `counting.entity`
  - `counting.repository`
  - `counting.service`
  - `grouping.entity`
  - `grouping.repository`
- 핵심 파일:
  - `counting/service/UserStatsQueryService`
    - 유저별 top 키워드 그룹 조회
  - `counting/service/TargetStatsQueryService`
    - 타겟 랭킹 조회
  - `counting/service/UserKeywordTotalService`
    - 유저-키워드 누적치 CRUD
  - `counting/service/TargetKeywordTotalService`
    - 타겟-키워드 누적치 CRUD
  - `grouping/entity/KeywordGroup`
    - 유사 키워드들을 묶는 그룹
  - `grouping/entity/KeywordGroupMember`
    - 그룹과 키워드의 연결
  - `counting/entity/UserStats`, `TargetStats`
    - 이미 계산된 랭킹 row
  - `counting/entity/UserKeywordTotal`, `TargetKeywordTotal`
    - 특정 유저/타겟 기준 키워드 누적치
- 구조 특징:
  - `stats`가 이벤트/국가/카테고리/타겟 축 집계라면,
  - `analysis`는 키워드와 랭킹 중심의 분석 계층이다
  - 성격상 일부는 운영용이라기보다 사전 계산 결과를 노출하는 API에 가깝다

## 8. 리소스와 설정 파일 구조

### `src/main/resources`

핵심 설정은 프로필별 `application-*.properties` 조합으로 관리된다.

- `application.properties`
  - 공통 설정
  - 기본 활성 프로필(`dev`)
  - datasource 공통 옵션
  - Kafka serializer/deserializer
  - mail 설정
  - outbox 설정
  - country default fallback
  - monitoring 설정
- `application-dev.properties`
  - 로컬 개발용 포트, DB, Redis, Kafka, JWT, OAuth, moderation, share-link base URL
- `application-prod.properties`
  - 운영용 DB validate 모드
  - 운영 Redis/Kafka 주소
  - 외부 URL/환경 변수 중심 설정
- `application-test.properties`
  - 테스트용 DB/JWT/Redis 설정

정적 파일도 일부 있다.

- `static/stats/index.html`
  - 통계 확인용 정적 페이지
- `static/stats/country-code-check.html`
  - 국가 코드 확인용 정적 페이지

## 9. DB 관련 디렉터리 구조

### `docker/postgres`

- 역할:
  - Postgres 초기 스키마, 반복 적용 마이그레이션, 수동 보정 SQL 보관
- 하위 구조:
  - `initdb`
    - 새 DB가 처음 뜰 때 실행되는 초기 SQL
  - `migration`
    - 반복 적용 가능한 구조 변경 SQL
  - `manual`
    - 수동 백필/검증 SQL
- 핵심 포인트:
  - `start-postgres-with-repeatable-seed.sh`
    - 기존 volume가 있는 경우 migration과 country seed를 다시 적용
  - 통계 관련 테이블 생성/변경 SQL이 여기에 모여 있다
  - `pg_trgm`, `pgvector` 확장 활성화 SQL도 포함된다

## 10. 문서와 스크립트 폴더

### `docs`

- 역할:
  - 기능 계획서, API 설계 메모, 통계 배포/검증 메모
- 언제 보는가:
  - 코드에 없는 의도와 작업 맥락을 파악할 때
- 포함 내용 예:
  - search API 계획
  - sent wishes / my reports API 계획
  - 실시간 통계 설계 메모
  - Postgres initdb 워크플로우

### `scripts`

- 역할:
  - SQL seed/backfill/migration 적용을 돕는 PowerShell 스크립트
- 언제 보는가:
  - 운영성 데이터 작업이나 로컬 데이터 보정 시
- 포함 내용 예:
  - country seed 적용
  - country audit migration 적용
  - wish stats source backfill
  - 국가 seed SQL 생성

## 11. 테스트 패키지 구조

테스트는 메인 구조를 완전히 복제하진 않지만, 중요한 흐름 위주로 존재한다.

### 주요 테스트 영역

- `global/auth`
  - `AuthIntegrationTest`
  - `AuthServiceTest`
  - `JwtUtilTest`
  - `UserDetailsServiceImplTest`
- `wish/controller`, `wish/service`
  - 위시 생성/조회/sent/inbox 로직 검증
- `target/controller`, `target/service`
  - 대상 검색/CRUD/suggestion 성격 검증
- `stats/service`
  - projection/query 로직 검증
- `moderation/client`, `moderation/service`
  - moderation 연동과 서비스 로직 확인
- `mail/service`
  - 메일 인증 로직 확인
- `country/service`
  - 국가 판별/fallback 검증
- `wishingest/service`
  - 멱등성 수집 로직 검증
- `analysis/keyword/service`
  - 키워드 추출 통합 테스트
- `embedding`, `llm`
  - 외부 AI 연동 통합 테스트

### 테스트를 읽을 때 얻을 수 있는 것

- 어떤 패키지가 실제로 자주 수정되는 핵심 경로인지
- 코드 작성자가 어떤 케이스를 중요하게 봤는지
- 리팩터링 시 어느 흐름이 깨지면 안 되는지

## 12. 이 저장소를 읽을 때 특히 주의할 점

### 12.1 `stats`와 `analysis`는 같은 것이 아니다

- `stats`
  - 운영 통계 API에 직접 가까운 집계
  - 이벤트/국가/카테고리/타겟 축
- `analysis`
  - 키워드 그룹, 랭킹, 누적치 같은 분석성 데이터

둘 다 "통계처럼 보이지만" 관심사가 다르다.

### 12.2 `wish`가 중심이지만 모든 책임을 혼자 가지진 않는다

`WishServiceImpl`는 핵심 오케스트레이터이지만, 실제로는 아래 패키지와 강하게 연결된다.

- `target`
- `sharelink`
- `user`
- `moderation`
- `stats`
- `outbox`

즉, 위시 기능을 수정할 때는 `wish`만 보면 충분하지 않은 경우가 많다.

### 12.3 수집 경로가 두 겹이다

위시는 직접 생성 API와 ingest API 두 경로가 있다.

- 직접 생성:
  - `WishController`
- 멱등성 수집:
  - `WishIngestController`
  - `WishRaw`

프론트가 어느 경로를 쓰는지에 따라 디버깅 시작점이 달라진다.

### 12.4 완전히 정리되지 않은 흔적도 함께 존재한다

실제 코드를 읽어보면 아래처럼 "구조상 살아 있지만 중심 흐름은 아닌 것"도 있다.

- `country.enumtype.CountryCode`
- `target.entity.TargetAlias`
- `target.entity.TargetCategoryCode`
- `country.controller.ExampleController`
- 일부 `TODO`와 하드코딩 값

이것들은 삭제 대상이라고 단정할 수는 없지만, 현재 핵심 런타임 흐름의 한가운데는 아니다.

## 13. 처음 합류한 사람이 추천받을 읽기 순서

### 13.1 제품 기능을 먼저 이해하고 싶을 때

1. `wish`
2. `target`
3. `event`
4. `sharelink`
5. `report`
6. `user`

### 13.2 인증과 외부 연동을 먼저 이해하고 싶을 때

1. `global`
2. `user`
3. `social`
4. `mail`
5. `moderation`

### 13.3 비동기와 실시간을 먼저 이해하고 싶을 때

1. `outbox`
2. `wishingest`
3. `wishraw`
4. `keyword`
5. `realtime`
6. `stats`

### 13.4 통계 화면이나 데이터 파이프라인을 수정해야 할 때

1. `stats`
2. `analysis`
3. `country`
4. `category`
5. `docker/postgres/migration`

## 14. 최종 요약

이 저장소를 한 문장으로 정리하면 다음과 같다.

`wish`를 중심으로 `user/auth`, `target/sharelink`, `moderation`, `outbox`, `keyword`, `realtime`, `stats`가 연결된 이벤트 지향 Spring Boot 백엔드다.

가장 중요한 읽기 포인트는 세 가지다.

- 핵심 비즈니스 중심은 `wish`
- 인증과 외부 접점 중심은 `global`, `social`, `mail`
- 비동기/실시간/통계 중심은 `outbox`, `keyword`, `realtime`, `stats`

이 세 축을 잡고 보면 나머지 패키지들의 역할이 훨씬 쉽게 정리된다.
