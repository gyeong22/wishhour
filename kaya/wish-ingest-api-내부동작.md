# POST /api/v1/wishes/ingest 내부 동작 분석

## 전체 흐름

```
HTTP POST /api/v1/wishes/ingest
  ├─ Header: Idempotency-Key
  ├─ Body: WishIngestRequest
  └─ Auth: UserDetailsImpl (없으면 anonymous, writerId = null)
         ↓
   WishIngestController.ingestWish()
         ↓
   WishIngestService.ingest()
         ↓
   [멱등키 중복 체크] ─── 기존 있으면 → resolveExistingWishId() 반환 (202)
         ↓ (신규)
   [RecipientType 검증]
         ↓
   WishRaw 저장 (status = RECEIVED)
         ↓
   WishService.createWish() 또는 createWishByLink()
         ↓
   WishRaw.markProcessed(wishId)
         ↓
   return wishId → 202 Accepted
```

---

## 요청 스펙

| 필드 | 타입 | 필수 | 제약 |
|------|------|------|------|
| `content` | String | O | max 1000자 |
| `nickname` | String | O | max 8자 |
| `recipientType` | enum | X | `TARGET` \| `USER`, 기본값 `TARGET` |
| `recipientTarget` | String | 조건부 | TARGET 타입 필수 |
| `categoryId` | Long | 조건부 | TARGET 타입 필수 |
| `shareToken` | String | 조건부 | USER 타입 필수 |
| `eventId` | Long | X | 이벤트 연동 시 |

---

## 단계별 상세

### 1. 멱등키 처리 (`WishIngestService`)

- `Idempotency-Key` 헤더값으로 `wish_raw` 테이블 조회
- **이미 존재** → `processed_wish_id` 반환 (새로 저장하지 않음, 중복 요청 방어)
- **동시 요청 경쟁 조건** → `DataIntegrityViolationException` 발생 시 기존 레코드 조회로 fallback
- **신규** → 이하 단계 진행

### 2. RecipientType 검증

| 타입 | 필수 | 금지 |
|------|------|------|
| `TARGET` | `recipientTarget` + `categoryId` | `shareToken` |
| `USER` | `shareToken` | `recipientTarget` |

타입이 null이면 `TARGET`으로 기본 처리.

### 3. WishRaw 저장

- 원본 요청 데이터를 `wish_raw` 테이블에 보관 (`status = RECEIVED`)
- 감사 로그 / 이중 처리 방지 역할

### 4-A. TARGET 타입 → `WishService.createWish()`

1. `targetService.getOrCreateTargetId(name, categoryId)` — target 없으면 새로 생성
2. `Wish` 엔티티 생성 및 저장 (`status = ACTIVE`)
3. **욕설 검증 (동기)** — ML 서버 `/score` 단건 호출
   - `score >= 0.9` → `wish.status = HIDDEN` 으로 즉시 변경
   - HIDDEN 처리된 경우 이후 단계 스킵하고 wishId 반환
4. 정상 소원인 경우:
   - `wishStatsProjectionService.recordWishActivated()` — 통계 반영
   - `OutboxEvent` 저장 (`WISH_CREATED`, status=`PENDING`) — Outbox 패턴으로 이벤트 발행

### 4-B. USER 타입 → `WishService.createWishByLink()`

1. `shareToken`으로 `ShareLink` 조회
2. 검증:
   - 링크 활성 상태 확인
   - 링크 만료 여부 확인
   - 본인에게 보내기 차단
   - `allowAnonymousWish = false`인 경우 로그인 필수
3. `Wish` 저장 (`recipientUserId = shareLink.getUserId()`)
4. `wishStatsProjectionService.recordWishActivated()` — 통계 반영
   - ⚠️ 욕설 검증 미적용 (코드 내 TODO 주석)

### 5. WishRaw 상태 업데이트

- `WishRaw.markProcessed(wishId)` 호출
- `status = PROCESSED`, `processed_wish_id = wishId` 세팅

---

## 욕설 처리 이중 구조

| 구분 | 타이밍 | 방식 | 대상 |
|------|--------|------|------|
| **동기 검증** (`WishServiceImpl`) | 소원 저장 직후 즉시 | ML `/score` 단건 호출 | TARGET 타입만 |
| **배치 검증** (`ModerationTasklet`) | 30초마다 스케줄 | ML `/scoreBatch` 배치 호출 | `recipient_target_id IS NULL` 소원 |

- 동기 검증에서 빠진 소원(USER 타입 등)을 배치가 커버하는 이중 안전망 구조
- 배치는 커서 기반 페이지네이션으로 `lastProcessedId` 이후 신규분만 처리

---

## 관련 파일

| 파일 | 역할 |
|------|------|
| `wishingest/controller/WishIngestController.java` | HTTP 엔드포인트 |
| `wishingest/service/WishIngestService.java` | 멱등성 처리 + WishRaw 관리 |
| `wish/service/WishServiceImpl.java` | 실제 Wish 생성 + 욕설 검증 |
| `wishraw/entity/WishRaw.java` | 원본 요청 저장 엔티티 |
| `WishHourBatch/.../ModerationTasklet.java` | 배치 욕설 검증 |
