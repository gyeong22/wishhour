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
 * statsMaterializationJob 통합 테스트
 *
 * 검증 대상:
 * - USER 소원 기반 user_stats 재계산 (user_id, group_id, count, rank, event_id)
 * - TARGET 소원 기반 target_stats 재계산 (stats_type, entity_value, count, rank, event_id)
 * - group_id=null 키워드 → stats에서 제외 (클러스터링 미완료 키워드)
 * - 재실행 시 기존 stats 삭제 후 재계산 (멱등성 보장)
 * - user_stats RANK가 count 내림차순으로 정확히 매겨지는지
 *
 * 실행 시점 전제:
 * - 어스아워 이벤트 배치 2회차 완료 후에만 실행됨
 * - 정기 배치(새벽 2시)에서는 실행하지 않음
 *
 * Job Parameters:
 * - eventId (Long): 재계산 대상 이벤트 ID
 * - runTime (Long): JobInstance 구분용
 */
class StatsMaterializationJobIntegrationTest extends BatchIntegrationTestBase {

    @Autowired
    private JobLauncher jobLauncher;

    @Autowired
    @Qualifier("statsMaterializationJob")
    private Job statsMaterializationJob;

    private long runTime = System.currentTimeMillis();

    private JobExecution runStatsJob(long eventId) throws Exception {
        JobParameters params = new JobParametersBuilder()
                .addLong("eventId", eventId)
                .addLong("runTime", runTime++)
                .toJobParameters();
        return jobLauncher.run(statsMaterializationJob, params);
    }

    // USER 소원 + group_id 있는 키워드 → user_stats에 count, rank가 올바르게 삽입되는지 확인
    @Test
    void USER_소원의_user_stats가_재계산된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(1L);  // group_id=1 (클러스터링 완료)
        Long wishId = insertUserWish(7L, 100L, t);
        insertWishKeyword(wishId, keywordId);

        runStatsJob(7L);

        Integer count = jdbcTemplate.queryForObject(
                "SELECT count FROM user_stats WHERE user_id = 100 AND group_id = 1 AND event_id = 7",
                Integer.class);
        assertThat(count).isEqualTo(1);
    }

    // TARGET 소원 + group_id 있는 키워드 → target_stats에 count, rank가 올바르게 삽입되는지 확인
    // stats_type='KEYWORD_GROUP', entity_value=group_id(문자열)
    @Test
    void TARGET_소원의_target_stats가_재계산된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(2L);  // group_id=2
        Long wishId = insertTargetWish(7L, 50L, t);
        insertWishKeyword(wishId, keywordId);

        runStatsJob(7L);

        Integer count = jdbcTemplate.queryForObject(
                "SELECT count FROM target_stats WHERE stats_type = 'KEYWORD_GROUP' AND entity_value = '2' AND event_id = 7",
                Integer.class);
        assertThat(count).isEqualTo(1);
    }

    // group_id=null인 키워드(클러스터링 미완료)는 stats에서 제외되는지 확인
    // AI 팀이 클러스터링 완료 전까지는 group_id IS NOT NULL 조건으로 걸러짐
    @Test
    void group_id_없는_키워드는_stats에서_제외된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(null);  // group_id=null (클러스터링 미완료)
        Long wishId = insertUserWish(7L, 100L, t);
        insertWishKeyword(wishId, keywordId);

        runStatsJob(7L);

        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user_stats WHERE event_id = 7", Integer.class))
                .isEqualTo(0);
        assertThat(jdbcTemplate.queryForObject("SELECT COUNT(*) FROM target_stats WHERE event_id = 7", Integer.class))
                .isEqualTo(0);
    }

    // 동일 이벤트로 두 번 실행해도 stats가 중복되지 않고 최신 결과만 남는지 확인 (멱등성)
    // 내부적으로 DELETE + INSERT이므로 재실행해도 동일한 결과가 보장되어야 함
    @Test
    void 재실행_시_기존_stats_삭제_후_재계산된다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long keywordId = insertKeyword(1L);
        Long wishId = insertUserWish(7L, 100L, t);
        insertWishKeyword(wishId, keywordId);

        runStatsJob(7L);
        runStatsJob(7L);  // 재실행 (runTime이 달라서 새 JobInstance)

        // 중복 없이 1개만 존재해야 함
        assertThat(jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM user_stats WHERE user_id = 100 AND event_id = 7",
                Integer.class))
                .isEqualTo(1);
    }

    // user_stats RANK가 count 내림차순으로 올바르게 매겨지는지 확인
    // RANK() OVER (PARTITION BY user_id ORDER BY COUNT(*) DESC)
    @Test
    void user_stats_RANK는_count_내림차순이다() throws Exception {
        Instant t = Instant.parse("2026-03-27T10:00:00Z");
        Long kw1 = insertKeyword(1L);  // group_id=1
        Long kw2 = insertKeyword(2L);  // group_id=2

        // user_id=100: group_id=1 소원 2개, group_id=2 소원 1개
        // → group_id=1이 count=2로 rank=1, group_id=2가 count=1로 rank=2
        Long w1 = insertUserWish(7L, 100L, t);
        Long w2 = insertUserWish(7L, 100L, t.plusSeconds(1));
        Long w3 = insertUserWish(7L, 100L, t.plusSeconds(2));
        insertWishKeyword(w1, kw1);
        insertWishKeyword(w2, kw1);
        insertWishKeyword(w3, kw2);

        runStatsJob(7L);

        Long rankOfGroup1 = jdbcTemplate.queryForObject(
                "SELECT rank FROM user_stats WHERE user_id = 100 AND group_id = 1 AND event_id = 7",
                Long.class);
        Long rankOfGroup2 = jdbcTemplate.queryForObject(
                "SELECT rank FROM user_stats WHERE user_id = 100 AND group_id = 2 AND event_id = 7",
                Long.class);

        assertThat(rankOfGroup1).isEqualTo(1L);
        assertThat(rankOfGroup2).isEqualTo(2L);
    }
}
