# Outbox 정리 job

권장 방식:

- `PENDING`, `FAILED`
  - 남겨 두고 publisher가 계속 처리
- `SENT`
  - 일정 기간 보관 후 cleanup 배치로 삭제

예시 정책:

- `SENT` 후 7일 지난 row 삭제
- 또는 30일 지난 row 삭제

왜 배치가 맞나:

- 발행 직후 바로 지우면 운영 추적이 어려워진다
- `SENT` 데이터는 실시간 처리가 필요 없는 히스토리 데이터다
- 오래된 데이터만 주기적으로 지우면 된다

권장 cleanup 조건 예시:

```text
status = SENT
AND sent_at < now - retention_period
LIMIT N
```

주의할 점:

- 한 번에 너무 많이 지우지 말고 batch size를 둔다
- 오래된 `FAILED`를 어떻게 보관할지도 따로 정책을 정하는 편이 좋다

## 한 줄 요약

Outbox는 "DB 저장과 Kafka 발행을 안전하게 연결하는 중간 버퍼"다.
이 프로젝트에서는 위시 생성 이후 keyword/embedding 같은 비동기 후처리를 이어 주고, 현재는 성공한 이벤트도 삭제하지 않고 `SENT` 상태로 누적되므로, 나중에 `SENT` 정리 배치를 붙이는 것이 자연스럽다.

---

# Keyword Counting 배치 TODO

## 팀 분담 (확정)

| 담당 | 범위 |
|---|---|
| 백엔드 팀 | 배치 구조 + 카운팅 로직 (이 파일) |
| AI 팀 | keyword 클러스터링 (keyword.group_id 채우는 것) |

> 클러스터링은 AI 팀 담당. 배치 팀은 group_id가 채워진 이후의 카운팅 + 통계를 담당.

---

## 이미 있음 (WishHourBE)

- 위시 생성 후 `WISH_CREATED` outbox 저장
- `OutboxPublisher`를 통한 Kafka 발행
- `WishCreatedKeywordConsumer`
- `wish_keyword` 저장
- `WISH_KEYWORDS_EXTRACTED` outbox 저장
- `WishKeywordsExtractedEmbeddingConsumer`
- `keyword`, `keyword_embedding`, `wish_keyword` 엔티티
- `KeywordGroup`, `KeywordGroupMember` 엔티티 틀
- `UserKeywordTotal`, `TargetKeywordTotal`, `UserStats`, `TargetStats` 엔티티 틀

## 이미 구현됨 (WishHourBatch)

- ✅ `KeywordCountingJobConfig` — keywordCountingJob (1 Step: 카운팅) 정의
- ✅ `StatsMaterializationJobConfig` — statsMaterializationJob (1 Step: Stats 재계산) 정의
- ✅ `KeywordCountingScheduler` — 새벽 2시 정기 배치
- ✅ `EventBasedCountingScheduler` — 어스아워 중 최대 2회 실행
- ✅ `KeywordCountItemReader` — wish_keyword 집계 조회
- ✅ `KeywordCountItemProcessor` — pass-through
- ✅ `KeywordCountItemWriter` — UserKeywordTotal, TargetKeywordTotal UPSERT
- ✅ `StatsMaterializationTasklet` — UserStats, TargetStats 재계산
- ✅ `BatchCountingStatus` 엔티티 + JPA Repository — 이벤트별 배치 상태 관리
- ✅ `BatchCutoffStatus` 엔티티 + JPA Repository — 마지막 cutoff 영속 (from 기준)
- ✅ `KeywordCountJdbcRepository` — 집계 조회 + 벌크 UPSERT
- ✅ `StatsJdbcRepository` — UserStats, TargetStats 재계산 SQL
- ✅ `EventJdbcRepository` — 진행 중 이벤트 조회
- ✅ `AtomicBoolean isRunning` — 정기/이벤트 배치 동시 실행 방지

## 아직 해야 함

### BE 측 선행 작업
- [ ] `batch_counting_status`, `batch_cutoff_status` 테이블 migration SQL 작성
  - (JPA ddl-auto=update 로 자동 생성되지만 배포 시 명시적 migration 권장)
- ✅ `UserKeywordTotal` unique constraint (user_id, keyword_id, event_id) 추가 완료
- ✅ `TargetKeywordTotal` unique constraint (target_id, keyword_id, event_id) 추가 완료

### 배치 측 추가 작업
- [ ] 배치 실패 알림 — `BatchJobExecutionListener` 구현 (현재 TODO)
- [ ] `ModerationScheduler`에도 `AtomicBoolean` 적용 필요 여부 검토
- ✅ 통합 테스트 — Testcontainers 기반 keywordCountingJob (8개) + statsMaterializationJob (5개)
- ✅ 배치 실패 시 cutoff 미저장 — `JobExecution` 상태 체크 후 COMPLETED일 때만 saveCutoff()
- ✅ `/internal/batch` 수동 트리거 엔드포인트 — `BatchTriggerController` (local/dev 전용)

### AI 팀 완료 후
- [ ] `UserStats`, `TargetStats` 재계산 결과 검증
  - keyword.group_id가 채워진 이후에만 의미있는 데이터가 들어감
  - AI 팀 클러스터링 완료 전까지는 group_id IS NOT NULL 조건으로 걸러짐

---

## 실행 타이밍 정리

```
어스아워 이전 (평소)
└─ 새벽 2:00 AM: 정기 카운팅 배치 실행 (keywordCountingJob만)
   └─ 시간 cutoff 이전 소원의 wish_keyword 집계
   └─ UserKeywordTotal, TargetKeywordTotal 누적 업데이트
   └─ ⚠ UserStats, TargetStats 재계산 안 함 (이벤트 2회차 후에만)

어스아워 (예: endsAt 기준 -1시간 ~ endsAt, 소원 수집 중단 시간)
├─ API 닫음: 소원 수집 중단
├─ 1회차: 즉시 keywordCountingJob 실행
└─ 2회차: 15분 후 keywordCountingJob 실행
   └─ 파이프라인 지연으로 누락된 키워드까지 처리
   └─ batch_counting_status.ready_for_public = true
   └─ statsMaterializationJob 실행 (UserStats, TargetStats 재계산)

어스아워 종료 (endsAt)
└─ BE가 ready_for_public 확인 → 통계 공개
```

---

## 나중에 추가할 배치

- Outbox `SENT` 정리 배치
- ✅ 수동 실행용 `/internal/batch` 엔드포인트 (local/dev 전용, `@Profile` 보호)
