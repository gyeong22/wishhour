package com.star.wishhourbatch.common.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class StatsJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    /**
     * 특정 이벤트의 UserStats를 wish 데이터로부터 전체 재계산
     * - keyword.group_id가 있는 키워드만 대상 (클러스터링 완료된 것)
     * - 기존 데이터를 지우고 재삽입 (완전 재계산)
     * - RANK: 유저별로 그룹 카운트 높은 순서
     */
    public void recomputeUserStats(Long eventId) {
        jdbcTemplate.update("DELETE FROM user_stats WHERE event_id = ?", eventId);

        String insertSql = """
                INSERT INTO user_stats (user_stats_id, user_id, group_id, count, rank, event_id, created_at, updated_at)
                SELECT
                    nextval('basic_id_sequence'),
                    w.recipient_user_id                                                     AS user_id,
                    k.group_id,
                    COUNT(*)                                                                AS count,
                    RANK() OVER (
                        PARTITION BY w.recipient_user_id
                        ORDER BY COUNT(*) DESC
                    )                                                                       AS rank,
                    w.event_id,
                    now(),
                    now()
                FROM wish w
                INNER JOIN wish_keyword wk ON w.wish_id = wk.wish_id
                INNER JOIN keyword k ON wk.keyword_id = k.keyword_id
                WHERE w.event_id = ?
                  AND w.status = 'ACTIVE'
                  AND w.recipient_type = 'USER'
                  AND k.group_id IS NOT NULL
                GROUP BY w.recipient_user_id, k.group_id, w.event_id
                """;
        jdbcTemplate.update(insertSql, eventId);
    }

    /**
     * 특정 이벤트의 TargetStats를 wish 데이터로부터 전체 재계산
     * - stats_type: 'KEYWORD_GROUP'
     * - entity_value: group_id를 문자열로
     * - RANK: 이벤트 전체에서 그룹 카운트 높은 순서
     */
    public void recomputeTargetStats(Long eventId) {
        jdbcTemplate.update("DELETE FROM target_stats WHERE event_id = ?", eventId);

        String insertSql = """
                INSERT INTO target_stats (target_stats_id, stats_type, entity_value, count, rank, event_id, created_at, updated_at)
                SELECT
                    nextval('basic_id_sequence'),
                    'KEYWORD_GROUP'                                             AS stats_type,
                    kg.representation_name                                      AS entity_value,
                    COUNT(*)                                                    AS count,
                    RANK() OVER (ORDER BY COUNT(*) DESC)                        AS rank,
                    w.event_id,
                    now(),
                    now()
                FROM wish w
                INNER JOIN wish_keyword wk ON w.wish_id = wk.wish_id
                INNER JOIN keyword k ON wk.keyword_id = k.keyword_id
                INNER JOIN keyword_group kg ON k.group_id = kg.group_id
                WHERE w.event_id = ?
                  AND w.status = 'ACTIVE'
                  AND w.recipient_type = 'TARGET'
                  AND k.group_id IS NOT NULL
                GROUP BY kg.representation_name, w.event_id
                """;
        jdbcTemplate.update(insertSql, eventId);
    }
}
