package com.star.wishhourbatch.common.repository;

import com.star.wishhourbatch.common.dto.EventRow;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class EventJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    /**
     * 현재 진행 중인 이벤트 목록 조회 (startAt <= now <= endsAt)
     */
    public List<EventRow> findOngoingEvents(Instant now) {
        String sql = """
                SELECT event_id, name, start_at, ends_at
                FROM event
                WHERE start_at <= ? AND ends_at >= ?
                """;
        return jdbcTemplate.query(sql,
                (rs, rowNum) -> new EventRow(
                        rs.getLong("event_id"),
                        rs.getString("name"),
                        rs.getTimestamp("start_at").toInstant(),
                        rs.getTimestamp("ends_at").toInstant()
                ),
                now, now);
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
                now);
        return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
    }
}
