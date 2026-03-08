# Target 검색 API 구현 계획

## API 개요
- **Endpoint**: `GET /api/v1/wishes/targets`
- **목적**: 소원 작성 시 비유저 대상(연예인, 사물, 자연현상 등) 검색
- **인증**: 불필요
- **페이지네이션**: 커서 기반

---

## 1단계: ErrorCode 추가

`common/exception/ErrorCode.java`에 Target 검색 관련 에러코드 추가:

| Error Code | HTTP | 설명 |
|---|---|---|
| INVALID_KEYWORD | 400 | 검색 키워드가 비어 있음 |
| INVALID_CURSOR | 400 | cursor 형식이 올바르지 않음 |
| INVALID_SORT_FIELD | 400 | sortField가 허용 범위 벗어남 |
| INVALID_SEARCH_FIELD | 400 | searchField가 허용 범위 벗어남 |
| INVALID_SORT_TYPE | 400 | sortType이 허용 범위 벗어남 |
| INVALID_SIZE | 400 | size가 1~50 범위 벗어남 |

---

## 2단계: DTO 생성

### 요청 DTO
`target/dto/TargetSearchRequest.java`

| 필드 | 타입 | 필수 | 기본값 | 비고 |
|---|---|---|---|---|
| cursor | String | X | null | {sortField값}_{targetId} |
| size | int | X | 10 | 1~50 |
| searchField | String | X | "name" | 허용: name |
| keyword | String | O | - | 공백 불가 |
| sortField | String | X | "name" | 허용: name |
| sortType | String | X | "ASC" | ASC, DESC |

### 응답 DTO
`target/dto/TargetDto.java`

| 필드 | 타입 | 설명 |
|---|---|---|
| targetId | Long | 대상 식별자 |
| name | String | 대상 이름 |

최종 응답: `ApiResponse<CursorPageResponse<TargetDto>>`

---

## 3단계: Repository 쿼리 추가

`TargetRepository.java`에 커서 기반 검색 쿼리 추가:

- 첫 요청 (cursor 없음): `name LIKE '발%'` + 정렬 + LIMIT
- 다음 페이지 (cursor 있음): `(name > '발가락') OR (name = '발가락' AND id > 18)` + 정렬 + LIMIT
- JPQL 또는 QueryDSL 사용

---

## 4단계: Service 구현

### TargetService.java (인터페이스)
- `CursorPageResponse<TargetDto> searchTargets(TargetSearchRequest request)` 메서드 추가

### TargetServiceImpl.java (JPA 구현체)
1. 파라미터 검증 (keyword, cursor 형식, size 범위 등)
2. cursor 파싱 → sortField 값 + targetId 추출
3. Repository 호출 → 커서 기반 조회
4. hasNext 판별: size + 1개 조회 후 초과 여부 확인
5. nextCursor 생성: 마지막 요소의 `{name}_{targetId}`
6. CursorPageResponse 반환

---

## 5단계: Controller 구현

### TargetController.java
- `@RestController`로 변경
- `@RequestMapping("/api/v1/wishes/targets")`
- `@GetMapping` + `@RequestParam`으로 쿼리 파라미터 바인딩
- Service 호출 → `ApiResponse.success()` 반환

---

## 구현 순서 요약

```
1. ErrorCode 추가
2. TargetSearchRequest, TargetDto 생성
3. TargetRepository 커서 쿼리 추가
4. TargetService 인터페이스에 메서드 추가
5. TargetServiceImpl 검색 로직 구현
6. TargetController 엔드포인트 구현
```

---

## ES 전환 전략 (나중)
- TargetService 인터페이스는 유지
- ES 구현체 추가 → `@Primary`로 전환
- Controller/DTO 변경 없음