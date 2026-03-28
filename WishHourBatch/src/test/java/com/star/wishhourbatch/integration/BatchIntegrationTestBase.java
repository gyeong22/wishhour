package com.star.wishhourbatch.integration;

import com.star.wishhourbatch.keywordcounting.scheduler.EventBasedCountingScheduler;
import com.star.wishhourbatch.keywordcounting.scheduler.KeywordCountingScheduler;
import com.star.wishhourbatch.moderation.scheduler.ModerationScheduler;
import org.junit.jupiter.api.AfterEach;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.test.JobRepositoryTestUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.jdbc.Sql;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.sql.Timestamp;
import java.time.Instant;

/**
 * 키워드 카운팅 배치 통합 테스트 베이스
 *
 * - Testcontainers로 실제 PostgreSQL 16 사용 (H2 미사용 → UPSERT 구문 그대로 검증)
 * - static 컨테이너: JVM 전체에서 1개 컨테이너 공유 (테스트 클래스 간 재사용)
 * - @Sql(BEFORE_TEST_CLASS): Hibernate가 관리하지 않는 테이블(wish_keyword, keyword 등)을 한 번만 생성
 * - @MockitoBean 3개: 스케줄러 자동 실행 방지 (테스트 중 스케줄러가 Job을 실행하면 간섭됨)
 * - @AfterEach: 각 테스트 후 데이터 정리 (다음 테스트에 영향 없도록)
 */
@SpringBootTest
@Testcontainers
@Sql(scripts = "/sql/schema-test.sql", executionPhase = Sql.ExecutionPhase.BEFORE_TEST_CLASS)
abstract class BatchIntegrationTestBase {

    @Container
    static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:16-alpine");

    @DynamicPropertySource
    static void overrideDataSourceProps(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    // 스케줄러가 @Scheduled로 Job을 실행하면 테스트 Job 실행과 충돌하므로 Mock으로 교체
    @MockitoBean
    KeywordCountingScheduler keywordCountingScheduler;

    @MockitoBean
    EventBasedCountingScheduler eventBasedCountingScheduler;

    @MockitoBean
    ModerationScheduler moderationScheduler;

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    @Autowired
    protected JobRepository jobRepository;

    /**
     * 각 테스트 후 전체 데이터 초기화
     * - 통계 테이블: TRUNCATE RESTART IDENTITY (auto_increment 리셋)
     * - 원본 데이터: DELETE (wish, wish_keyword, keyword)
     * - Spring Batch 메타데이터: JobRepositoryTestUtils로 제거
     */
    @AfterEach
    void cleanUpAfterEach() {
        jdbcTemplate.execute("TRUNCATE TABLE user_keyword_total, target_keyword_total RESTART IDENTITY CASCADE");
        jdbcTemplate.execute("TRUNCATE TABLE user_stats, target_stats RESTART IDENTITY CASCADE");
        jdbcTemplate.execute("DELETE FROM wish_keyword");
        jdbcTemplate.execute("DELETE FROM wish");
        jdbcTemplate.execute("DELETE FROM keyword");
        jdbcTemplate.execute("DELETE FROM batch_cutoff_status");
        new JobRepositoryTestUtils(jobRepository).removeJobExecutions();
    }

    // ==================== 데이터 삽입 헬퍼 ====================

    /**
     * USER 타입 소원 삽입
     * wish_id는 basic_id_sequence에서 할당 (Hibernate가 관리하는 시퀀스)
     */
    protected Long insertUserWish(long eventId, long recipientUserId, Instant createdAt) {
        return jdbcTemplate.queryForObject(
                """
                INSERT INTO wish (wish_id, writer_user_id, country_id, nickname, content, status,
                                  recipient_target_id, recipient_user_id, recipient_type,
                                  share_link_id, event_id, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), 1, 1, 'tester', '건강하세요', 'ACTIVE',
                        NULL, ?, 'USER', NULL, ?, ?, ?)
                RETURNING wish_id
                """,
                Long.class,
                recipientUserId, eventId,
                Timestamp.from(createdAt), Timestamp.from(createdAt));
    }

    /**
     * TARGET 타입 소원 삽입
     */
    protected Long insertTargetWish(long eventId, long recipientTargetId, Instant createdAt) {
        return jdbcTemplate.queryForObject(
                """
                INSERT INTO wish (wish_id, writer_user_id, country_id, nickname, content, status,
                                  recipient_target_id, recipient_user_id, recipient_type,
                                  share_link_id, event_id, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), 1, 1, 'tester', '건강하세요', 'ACTIVE',
                        ?, NULL, 'TARGET', NULL, ?, ?, ?)
                RETURNING wish_id
                """,
                Long.class,
                recipientTargetId, eventId,
                Timestamp.from(createdAt), Timestamp.from(createdAt));
    }

    /**
     * INACTIVE 상태 소원 삽입 (USER 타입)
     */
    protected Long insertInactiveUserWish(long eventId, long recipientUserId, Instant createdAt) {
        return jdbcTemplate.queryForObject(
                """
                INSERT INTO wish (wish_id, writer_user_id, country_id, nickname, content, status,
                                  recipient_target_id, recipient_user_id, recipient_type,
                                  share_link_id, event_id, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), 1, 1, 'tester', '건강하세요', 'INACTIVE',
                        NULL, ?, 'USER', NULL, ?, ?, ?)
                RETURNING wish_id
                """,
                Long.class,
                recipientUserId, eventId,
                Timestamp.from(createdAt), Timestamp.from(createdAt));
    }

    /**
     * 키워드 삽입
     *
     * @param groupId 클러스터링 완료된 경우 group_id, 미완료면 null
     */
    protected Long insertKeyword(Long groupId) {
        return jdbcTemplate.queryForObject(
                "INSERT INTO keyword (group_id) VALUES (?) RETURNING keyword_id",
                Long.class, groupId);
    }

    /**
     * 소원-키워드 연결 삽입
     */
    protected void insertWishKeyword(long wishId, long keywordId) {
        jdbcTemplate.update(
                "INSERT INTO wish_keyword (wish_id, keyword_id) VALUES (?, ?)",
                wishId, keywordId);
    }

    // ==================== 조회 헬퍼 ====================

    protected Long getUserKeywordTotalCount(long userId, long keywordId, long eventId) {
        return jdbcTemplate.queryForObject(
                "SELECT total_count FROM user_keyword_total WHERE user_id = ? AND keyword_id = ? AND event_id = ?",
                Long.class, userId, keywordId, eventId);
    }

    protected Long getTargetKeywordTotalCount(long targetId, long keywordId, long eventId) {
        return jdbcTemplate.queryForObject(
                "SELECT total_count FROM target_keyword_total WHERE target_id = ? AND keyword_id = ? AND event_id = ?",
                Long.class, targetId, keywordId, eventId);
    }
}
