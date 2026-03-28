package com.star.wishhourbatch.common.dto;

import java.time.Instant;

/**
 * JDBC로 읽어온 이벤트 정보
 */
public record EventRow(
        Long eventId,
        String name,
        Instant startAt,
        Instant endsAt
) {}
