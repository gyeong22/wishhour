package com.star.wishhourbatch.common.repository;

import com.star.wishhourbatch.common.dto.EventRow;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class EventJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    /**
     * 현재 어스아워가 진행 중인 이벤트 목록 조회
     *
     * 어스아워 = endsAt - 1시간 ~ endsAt (소원을 빌 수 없는 1시간)
     * - event.startAt ~ endsAt: 소원이 이 이벤트로 집계되는 기간 (긴 기간일 수 있음)
     * - 배치는 어스아워 구간에만 실행되어야 하므로 endsAt 기준 1시간 전부터 감지
     */
    public List<EventRow> findOngoingEvents(Instant now) {
        String sql = """
                SELECT event_id, name, start_at, ends_at
                FROM event
                WHERE ends_at - INTERVAL '1 hour' <= ? AND ends_at >= ?
                """;
        return jdbcTemplate.query(sql,
                (rs, rowNum) -> new EventRow(
                        rs.getLong("event_id"),
                        rs.getString("name"),
                        rs.getTimestamp("start_at").toInstant(),
                        rs.getTimestamp("ends_at").toInstant()
                ),
                Timestamp.from(now), Timestamp.from(now));
    }

    /**
     * 가장 최근에 종료된 이벤트 조회 (종료 후 통계 공개용)
     */
    public Optional<EventRow> findMostRecentlyEndedEvent(Instant now) {
        String sql = """
                SELECT event_id, name, start_at, ends_at
                FROM event
                WHERE ends_at < ?
                ORDER BY ends_at DESC
                LIMIT 1
                """;
        List<EventRow> results = jdbcTemplate.query(sql,
                (rs, rowNum) -> new EventRow(
                        rs.getLong("event_id"),
                        rs.getString("name"),
                        rs.getTimestamp("start_at").toInstant(),
                        rs.getTimestamp("ends_at").toInstant()
                ),
                Timestamp.from(now));
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }
}
