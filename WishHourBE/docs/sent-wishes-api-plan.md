# 내가 보낸 소원 모아보기 API 구현 계획

## API 개요
- **Endpoint**: `GET /api/v1/users/me/sentWishes`
- **목적**: 로그인한 사용자가 보낸 모든 소원 조회
- **인증**: 필요 (TODO: 현재 미구현 → 임시로 userId를 파라미터로 받음)
- **페이지네이션**: 커서 기반
- **조건**: recipient_type 구분 없이 (USER + TARGET) 내가 보낸 소원 전부

---

## 주요 규칙

### 응답 필드
- content 전문 노출 (본인 소원이므로 status 관계없이)
- fromUserId, fromUserName 제외

### keyword
- 선택 파라미터 (없으면 전체 조회)
- 있으면 content 내 검색

### Cursor 규칙
- 형식: `{createdAt}_{wishId}` (예: `2026-03-04T11:40:00Z_98`)
- 첫 번째 `_` 기준 split

---

## 1단계: DTO 생성

### SentWishSearchRequest
| 필드 | 타입 | 필수 | 기본값 |
|---|---|---|---|
| cursor | String | X | null |
| size | int | X | 10 (1~50) |
| sortField | String | X | "createdAt" |
| keyword | String | X | null |

### SentWishDto
| 필드 | 타입 | 설명 |
|---|---|---|
| wishId | Long | 소원 ID |
| countryId | Long | 작성 국가 ID |
| content | String | 소원 전문 (status 무관) |
| status | String | ACTIVE, HIDDEN, DELETED, REPORTED |
| createdAt | Instant | 작성일시 |

---

## 2단계: WishRepository 쿼리 추가

- 조건: `writer_user_id = :userId`
- keyword 있을 때: `+ content LIKE '%keyword%'`
- keyword 없을 때: 전체 조회
- 정렬: createdAt DESC/ASC + wishId 타이브레이커
- 4가지 조합: (keyword 유무) x (cursor 유무) → 메서드 4개 (DESC 고정 가능하면 줄일 수 있음)

---

## 3단계: WishService 메서드 추가

### WishService 인터페이스
- `CursorPageResponse<SentWishDto> searchSentWishes(Long userId, SentWishSearchRequest request)`

### WishServiceImpl
1. 파라미터 검증 (size, sortField, cursor)
2. keyword 유무에 따라 쿼리 분기
3. cursor 파싱 → createdAt + wishId
4. hasNext 판별 (size+1)
5. nextCursor 생성

---

## 4단계: Controller 엔드포인트 추가

### WishController (기존에 추가)
- `@GetMapping("/api/v1/users/me/sentWishes")`
- TODO: 인증 구현 후 @AuthenticationPrincipal로 userId 획득
- 현재: @RequestParam으로 userId 임시 수신

---

## 구현 순서

```
1. SentWishSearchRequest, SentWishDto 생성
2. WishRepository에 sent 쿼리 추가
3. WishService 인터페이스에 메서드 추가
4. WishServiceImpl 구현
5. Controller 엔드포인트 추가 (별도 컨트롤러 or 기존 WishController)
6. 테스트 코드
```

---

## 참고: 기존 WishController와 URL 충돌 없음
- 기존: `GET /api/v1/wishes` (전체 소원 검색)
- 신규: `GET /api/v1/users/me/sentWishes` (내가 보낸 소원)
