package com.star.wishhourbatch.common.repository;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

@Repository
@RequiredArgsConstructor
public class KeywordCountJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    /**
     * 지정 시간 범위 내 소원의 (recipient, keyword) 집계 카운트 조회
     * - 시간 cutoff: wish.created_at < cutoffTime
     * - wish_keyword 존재 (INNER JOIN으로 자동 처리)
     * - ACTIVE 상태 소원만
     */
    public List<KeywordCountRow> findCountsInRange(Instant from, Instant cutoff) {
        String sql = """
                SELECT
                    w.event_id,
                    w.recipient_type,
                    w.recipient_user_id,
                    w.recipient_target_id,
                    wk.keyword_id,
                    COUNT(*) AS count
                FROM wish w
                INNER JOIN wish_keyword wk ON w.wish_id = wk.wish_id
                WHERE w.created_at >= ?
                  AND w.created_at < ?
                  AND w.status = 'ACTIVE'
                GROUP BY w.event_id, w.recipient_type, w.recipient_user_id, w.recipient_target_id, wk.keyword_id
                """;
        return jdbcTemplate.query(sql,
                (rs, rowNum) -> new KeywordCountRow(
                        rs.getLong("event_id"),
                        rs.getString("recipient_type"),
                        rs.getObject("recipient_user_id", Long.class),
                        rs.getObject("recipient_target_id", Long.class),
                        rs.getLong("keyword_id"),
                        rs.getLong("count")
                ),
                Timestamp.from(from), Timestamp.from(cutoff));
    }

    /**
     * UserKeywordTotal upsert (user_id + keyword_id + event_id 기준 카운트 누적)
     */
    public void upsertUserKeywordTotal(Long userId, Long keywordId, Long eventId, long count) {
        String sql = """
                INSERT INTO user_keyword_total (user_keyword_total_id, user_id, keyword_id, event_id, total_count, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), ?, ?, ?, ?, now(), now())
                ON CONFLICT (user_id, keyword_id, event_id)
                DO UPDATE SET total_count = user_keyword_total.total_count + EXCLUDED.total_count,
                              updated_at = now()
                """;
        jdbcTemplate.update(sql, userId, keywordId, eventId, count);
    }

    /**
     * TargetKeywordTotal upsert (target_id + keyword_id + event_id 기준 카운트 누적)
     */
    public void upsertTargetKeywordTotal(Long targetId, Long keywordId, Long eventId, long count) {
        String sql = """
                INSERT INTO target_keyword_total (target_keyword_total_id, target_id, keyword_id, event_id, total_count, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), ?, ?, ?, ?, now(), now())
                ON CONFLICT (target_id, keyword_id, event_id)
                DO UPDATE SET total_count = target_keyword_total.total_count + EXCLUDED.total_count,
                              updated_at = now()
                """;
        jdbcTemplate.update(sql, targetId, keywordId, eventId, count);
    }

    /**
     * UserKeywordTotal 벌크 upsert (chunk 단위 일괄 처리)
     */
    public void batchUpsertUserKeywordTotal(List<KeywordCountRow> rows) {
        String sql = """
                INSERT INTO user_keyword_total (user_keyword_total_id, user_id, keyword_id, event_id, total_count, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), ?, ?, ?, ?, now(), now())
                ON CONFLICT (user_id, keyword_id, event_id)
                DO UPDATE SET total_count = user_keyword_total.total_count + EXCLUDED.total_count,
                              updated_at = now()
                """;
        jdbcTemplate.batchUpdate(sql, rows, rows.size(), (ps, row) -> {
            ps.setLong(1, row.recipientUserId());
            ps.setLong(2, row.keywordId());
            ps.setLong(3, row.eventId());
            ps.setLong(4, row.count());
        });
    }

    /**
     * TargetKeywordTotal 벌크 upsert (chunk 단위 일괄 처리)
     */
    public void batchUpsertTargetKeywordTotal(List<KeywordCountRow> rows) {
        String sql = """
                INSERT INTO target_keyword_total (target_keyword_total_id, target_id, keyword_id, event_id, total_count, created_at, updated_at)
                VALUES (nextval('basic_id_sequence'), ?, ?, ?, ?, now(), now())
                ON CONFLICT (target_id, keyword_id, event_id)
                DO UPDATE SET total_count = target_keyword_total.total_count + EXCLUDED.total_count,
                              updated_at = now()
                """;
        jdbcTemplate.batchUpdate(sql, rows, rows.size(), (ps, row) -> {
            ps.setLong(1, row.recipientTargetId());
            ps.setLong(2, row.keywordId());
            ps.setLong(3, row.eventId());
            ps.setLong(4, row.count());
        });
    }
}
