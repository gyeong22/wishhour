package com.star.wishhourbatch.integration;

import org.junit.jupiter.api.Test;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobExecution;
import org.springframework.batch.core.JobParameters;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * keywordCountingJob 통합 테스트
 *
 * 검증 대상:
 * - USER 소원의 키워드가 user_keyword_total에 집계되는지
 * - TARGET 소원의 키워드가 target_keyword_total에만 집계되는지
 * - cutoff 이후 소원 제외 (created_at < cutoff 조건)
 * - from 이전 소원 제외 (created_at >= from 조건)
 * - wish_keyword 없는 소원 → INNER JOIN으로 자동 제외
 * - INACTIVE 상태 소원 제외
 * - 서로 다른 event_id 소원 → event_id별 격리 집계
 * - 연속 두 구간 배치 실행 → 누락 없이 누적 (중복 집계 없음)
 *
 * Job Parameters:
 * - from    (Long): 카운팅 시작 시각 epochMilli (inclusive)
 * - cutoff  (Long): 카운팅 종료 시각 epochMilli (exclusive)
 * - runTime (Long): JobInstance 구분용 (매 호출마다 다른 값)
 */
class KeywordCountingJobIntegrationTest extends BatchIntegrationTestBase {

    @Autowired
    private JobLauncher jobLauncher;

    @Autowired
    @Qualifier("keywordCountingJob")
    private Job keywordCountingJob;

    // runTime을 매 호출마다 다르게 만들기 위한 카운터
    // (같은 from/cutoff로 재실행 시 JobInstanceAlreadyCompleteException 방지)
    private long runTime = System.currentTimeMillis();

    private JobExecution runJob(Instant from, Instant cutoff) throws Exception {
        JobParameters params = new JobParametersBuilder()
                .addLong("from", from.toEpochMilli())
                .addLong("cutoff", cutoff.toEpochMilli())
                .addLong("runTime", runTime++)
                .toJobParameters();
        return jobLauncher.run(keywordCountingJob, params);
    }

    // USER 타입 소원의 키워드가 user_keyword_total에 정확히 집계되는지 확인
    // TARGET 쪽에는 아무것도 들어가면 안 됨
    @Test
    void USER_소원의_키워드가_user_keyword_total에_집계된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wishId = insertUserWish(7L, 100L, t);
        insertWishKeyword(wishId, keywordId);

        runJob(t.minusSeconds(60), t.plusSeconds(60));

        assertThat(getUserKeywordTotalCount(100L, keywordId, 7L)).isEqualTo(1L);
        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM target_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // TARGET 타입 소원의 키워드가 target_keyword_total에만 집계되는지 확인
    // USER 쪽에는 아무것도 들어가면 안 됨
    @Test
    void TARGET_소원의_키워드가_target_keyword_total에_집계된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wishId = insertTargetWish(7L, 50L, t);
        insertWishKeyword(wishId, keywordId);

        runJob(t.minusSeconds(60), t.plusSeconds(60));

        assertThat(getTargetKeywordTotalCount(50L, keywordId, 7L)).isEqualTo(1L);
        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // cutoff와 동시각 or 이후에 생성된 소원은 집계에서 제외되는지 확인
    // wish.created_at < cutoff 조건: cutoff 시각 자체도 제외 (exclusive)
    @Test
    void cutoff_이후_소원은_집계에서_제외된다() throws Exception {
        Instant cutoff = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wishId = insertUserWish(7L, 100L, cutoff.plusSeconds(1));
        insertWishKeyword(wishId, keywordId);

        runJob(cutoff.minusSeconds(3600), cutoff);

        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // from 이전에 생성된 소원은 집계에서 제외되는지 확인
    // 이미 이전 배치에서 처리된 구간이므로 중복 집계 방지
    @Test
    void from_이전_소원은_집계에서_제외된다() throws Exception {
        Instant from = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wishId = insertUserWish(7L, 100L, from.minusSeconds(1));
        insertWishKeyword(wishId, keywordId);

        runJob(from, from.plusSeconds(3600));

        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // wish_keyword가 없는 소원은 INNER JOIN으로 자동 제외되는지 확인
    // 키워드 추출 파이프라인이 아직 처리하지 않은 소원에 해당
    @Test
    void wish_keyword_없는_소원은_집계에서_제외된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        insertUserWish(7L, 100L, t);  // wish_keyword 연결 없음

        runJob(t.minusSeconds(60), t.plusSeconds(60));

        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // INACTIVE 상태 소원은 집계에서 제외되는지 확인
    // 신고 등으로 비활성화된 소원은 통계에 반영하지 않음
    @Test
    void INACTIVE_소원은_집계에서_제외된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wishId = insertInactiveUserWish(7L, 100L, t);
        insertWishKeyword(wishId, keywordId);

        runJob(t.minusSeconds(60), t.plusSeconds(60));

        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_keyword_total", Integer.class))
                .isEqualTo(0);
    }

    // 서로 다른 event_id를 가진 소원이 event_id별로 격리 집계되는지 확인
    // user_keyword_total의 unique constraint: (user_id, keyword_id, event_id)
    @Test
    void 서로_다른_eventId의_소원은_이벤트별로_격리_집계된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);
        Long wish7 = insertUserWish(7L, 100L, t);
        Long wish8 = insertUserWish(8L, 100L, t.plusSeconds(1));
        insertWishKeyword(wish7, keywordId);
        insertWishKeyword(wish8, keywordId);

        runJob(t.minusSeconds(60), t.plusSeconds(120));

        // 같은 user_id + keyword_id라도 event_id가 다르면 별도 row
        assertThat(getUserKeywordTotalCount(100L, keywordId, 7L)).isEqualTo(1L);
        assertThat(getUserKeywordTotalCount(100L, keywordId, 8L)).isEqualTo(1L);
    }

    // 연속된 두 구간으로 배치를 각각 실행하면 두 구간의 소원이 누락 없이 누적되는지 확인
    // 1회차(t1~t2) + 2회차(t2~t3): 총 2개의 소원이 합산되어야 함
    @Test
    void 연속_두_구간_실행_시_소원이_누적_집계된다() throws Exception {
        Instant t1 = Instant.parse("2026-03-27T08:00:00Z");
        Instant t2 = Instant.parse("2026-03-27T10:00:00Z");
        Instant t3 = Instant.parse("2026-03-27T12:00:00Z");
        Long keywordId = insertKeyword(null);

        // t1~t2 구간 소원
        Long wish1 = insertUserWish(7L, 100L, t1.plusSeconds(30));
        // t2~t3 구간 소원
        Long wish2 = insertUserWish(7L, 100L, t2.plusSeconds(30));
        insertWishKeyword(wish1, keywordId);
        insertWishKeyword(wish2, keywordId);

        // 1회차: t1 ~ t2
        runJob(t1, t2);
        assertThat(getUserKeywordTotalCount(100L, keywordId, 7L)).isEqualTo(1L);

        // 2회차: t2 ~ t3 (이전 회차 결과에 누적됨)
        runJob(t2, t3);
        assertThat(getUserKeywordTotalCount(100L, keywordId, 7L)).isEqualTo(2L);
    }
}
