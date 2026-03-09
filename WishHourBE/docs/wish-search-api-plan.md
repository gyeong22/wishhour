# 소원 검색 API 구현 계획

## API 개요
- **Endpoint**: `GET /api/v1/wishes`
- **목적**: Target(비유저)에게 보내진 소원을 검색/목록 조회
- **인증**: 불필요
- **페이지네이션**: 커서 기반
- **조건**: recipient_type=TARGET인 소원만 (recipient_target_id 존재, recipient_user_id 없음)

---

## 주요 규칙

### preview 규칙
- content의 앞 30자 미리보기
- 30자 초과 시: `"이번 프로젝트 꼭 성공하게 해주세..."` (말줄임)
- **status별 대체 메시지**:
  - ACTIVE: 정상 preview 표시
  - HIDDEN: `"숨겨진 소원입니다."`
  - DELETED: `"삭제된 소원입니다."`
  - REPORTED: `"신고된 소원입니다."`

### Cursor 규칙
- 형식: `{createdAt}_{wishId}` (예: `2026-03-04T11:40:00Z_98`)
- 첫 번째 `_` 기준으로 split (createdAt에는 `_` 미포함)

---

## 1단계: Country 엔티티 생성

`common/entity/` 또는 `country/entity/`에 생성

| 컬럼 | 필드 | 타입 | 비고 |
|---|---|---|---|
| country_id | id | Long | PK (BaseEntity 상속) |
| country_name | countryName | String | |
| combined | combined | String | |

---

## 2단계: Wish 엔티티 생성

`wish/entity/`에 생성

| 컬럼 | 필드 | 타입 | 비고 |
|---|---|---|---|
| wish_id | id | Long | PK (BaseEntity 상속) |
| writer_user_id | writerUserId | Long | 작성자 (FK는 나중에) |
| country_id | country | Country | @ManyToOne |
| content | content | String | |
| status | status | String(Enum) | ACTIVE, HIDDEN, DELETED, REPORTED |
| recipient_target_id | recipientTarget | Target | @ManyToOne, nullable |
| recipient_user_id | recipientUserId | Long | nullable (나중에 User FK) |
| recipient_type | recipientType | String(Enum) | USER, TARGET |
| created_at | createdAt | Instant | BaseEntity |

---

## 3단계: ErrorCode 추가

기존 ErrorCode에 추가:

| Error Code | HTTP | 설명 |
|---|---|---|
| COUNTRY_NOT_FOUND | 404 | countryId에 해당하는 국가 없음 |

(INVALID_KEYWORD, INVALID_CURSOR 등은 이미 존재)

---

## 4단계: DTO 생성

### WishSearchRequest
| 필드 | 타입 | 필수 | 기본값 |
|---|---|---|---|
| cursor | String | X | null |
| size | int | X | 10 (1~50) |
| searchField | String | X | "content" |
| keyword | String | O | - |
| sortField | String | O | "createdAt" |
| sortType | String | O | "DESC" |
| countryId | Long | X | null |

### WishDto
| 필드 | 타입 | 설명 |
|---|---|---|
| wishId | Long | 소원 ID |
| preview | String | content 앞 30자 (비활성 시 "숨겨진 소원입니다") |
| createdAt | Instant | 작성일시 |

---

## 5단계: Repository

### CountryRepository
- 기본 JpaRepository

### WishRepository
- 커서 기반 검색 쿼리 (Target 소원만)
- 조건: `recipient_type = 'TARGET'`
- content LIKE '%keyword%' (contains 검색)
- countryId 필터 (optional)
- 정렬: createdAt DESC/ASC + wishId 타이브레이커

---

## 6단계: Service

### WishService 인터페이스
- `CursorPageResponse<WishDto> searchWishes(WishSearchRequest request)`

### WishServiceImpl
1. 파라미터 검증
2. countryId 존재 시 → Country 조회 (없으면 COUNTRY_NOT_FOUND)
3. cursor 파싱 → createdAt(Instant) + wishId
4. Repository 호출
5. preview 변환 (30자 + status 체크)
6. hasNext 판별 (size+1 조회)
7. nextCursor 생성: `{createdAt}_{wishId}`

---

## 7단계: Controller

### WishController
- `@RestController`
- `@RequestMapping("/api/v1/wishes")`
- `@GetMapping` → searchWishes
- `ApiResponse<CursorPageResponse<WishDto>>` 반환

---

## 구현 순서 요약

```
1. Country 엔티티 + Repository
2. Wish 엔티티 (Enum 포함) + Repository
3. ErrorCode 추가 (COUNTRY_NOT_FOUND)
4. WishSearchRequest, WishDto 생성
5. WishRepository 커서 쿼리
6. WishService 인터페이스 + 구현체
7. WishController 엔드포인트
8. 테스트 코드
```
