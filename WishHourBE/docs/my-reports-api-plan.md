# 내가 한 신고 내역 모아보기 API 구현 계획

## API 개요
- **Endpoint**: `GET /api/v1/support/reports/me`
- **목적**: 로그인한 사용자가 신고한 내역 조회
- **인증**: 필요 (TODO: 현재 미구현 → 임시로 userId 파라미터)
- **페이지네이션**: 오프셋 기반 (OffsetPageResponse 활용)
- **필터**: status (ALL / PENDING / ACCEPTED / REJECTED)

---

## 주요 규칙

### wishPreview
- 신고된 소원의 content 앞 30자 미리보기
- 30자 초과 시 말줄임(`...`)
- WishStatus와 무관하게 원본 content로 preview 생성 (본인이 신고한 소원)

### status 필터
- ALL: 전체 조회 (기본값)
- PENDING / ACCEPTED / REJECTED: 해당 상태만 조회

### reason
- 선택형 (VARCHAR로 저장)

---

## 1단계: Enum 생성

### ReportStatus
- `report/entity/ReportStatus.java`
- PENDING, ACCEPTED, REJECTED

---

## 2단계: Report 엔티티 생성

`report/entity/Report.java` (BaseEntity 상속)

| 컬럼 | 필드 | 타입 | 비고 |
|---|---|---|---|
| report_id | id | Long | PK (BaseEntity) |
| wish_id | wish | Wish | @ManyToOne |
| reporter_user_id | reporterUserId | Long | 신고자 (TODO: User FK) |
| reason | reason | String | 선택형 신고 사유 |
| status | status | ReportStatus | PENDING, ACCEPTED, REJECTED |
| created_at | createdAt | Instant | BaseEntity |

---

## 3단계: ErrorCode 추가

| Error Code | HTTP | 설명 |
|---|---|---|
| INVALID_STATUS | 400 | status 값이 허용 범위를 벗어남 |

---

## 4단계: DTO 생성

### MyReportSearchRequest
| 필드 | 타입 | 필수 | 기본값 |
|---|---|---|---|
| page | int | X | 0 |
| size | int | X | 10 (1~50) |
| sortField | String | X | "createdAt" |
| sortType | String | X | "DESC" |
| status | String | X | "ALL" |

### MyReportDto
| 필드 | 타입 | 설명 |
|---|---|---|
| reportId | Long | 신고 ID |
| wishId | Long | 신고된 소원 ID |
| wishPreview | String | 소원 content 앞 30자 |
| reason | String | 신고 사유 |
| status | String | PENDING / ACCEPTED / REJECTED |
| createdAt | Instant | 신고일시 |

---

## 5단계: ReportRepository

- `findByReporterUserId(Long userId, Pageable)` → Page<Report> (전체)
- `findByReporterUserIdAndStatus(Long userId, ReportStatus status, Pageable)` → Page<Report> (필터)

---

## 6단계: Service

### ReportService 인터페이스
- `OffsetPageResponse<MyReportDto> searchMyReports(Long userId, MyReportSearchRequest request)`

### ReportServiceImpl
1. 파라미터 검증 (page, size, sortField, sortType, status)
2. status 필터 분기 (ALL vs 특정 status)
3. Pageable + Sort 생성
4. Repository 호출
5. OffsetPageResponse 변환

---

## 7단계: Controller

### ReportController
- `@RestController`
- `@RequestMapping("/api/v1/support/reports")`
- `@GetMapping("/me")` + TODO 인증
- `ApiResponse<OffsetPageResponse<MyReportDto>>` 반환

---

## 8단계: 테스트 코드

### ReportServiceImplTest
- 파라미터 검증 (page, size, sortField, sortType, status)
- 전체 조회 (status=ALL)
- status 필터 (PENDING, ACCEPTED, REJECTED)
- wishPreview 30자 규칙
- 빈 결과

### ReportControllerTest
- 성공 케이스 (전체 조회, status 필터, 빈 결과)
- 실패 케이스 (INVALID_STATUS, INVALID_PAGE 등)

---

## 구현 순서

```
1. ReportStatus enum
2. Report 엔티티 + ReportRepository
3. ErrorCode 추가 (INVALID_STATUS)
4. MyReportSearchRequest, MyReportDto 생성
5. ReportService 인터페이스 + ReportServiceImpl
6. ReportController
7. 테스트 코드
```
