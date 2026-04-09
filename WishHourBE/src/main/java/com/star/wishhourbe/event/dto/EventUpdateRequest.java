package com.star.wishhourbe.event.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * 이벤트 수정 요청 DTO
 * 클라이언트는 ISO-8601 오프셋 포함 형식으로 시간을 전송해야 합니다.
 * Jackson이 자동으로 UTC Instant로 변환합니다.
 * <p>
 * 예시:
 * <pre>
 * "startAt": "2026-04-02T15:00:00+09:00"  (KST)
 * "startAt": "2026-04-02T06:00:00Z"       (UTC)
 * "startAt": "2026-04-02T06:00:00-05:00"  (EST)
 * </pre>
 */
@Getter
@Setter
public class EventUpdateRequest {
    private String name;
    private Integer year;

    /**
     * 이벤트 시작 시각.
     * ISO-8601 오프셋 포함 형식으로 전송해야 합니다 (예: 2026-04-02T15:00:00+09:00).
     */
    private Instant startAt;

    /**
     * 이벤트 종료 시각.
     * ISO-8601 오프셋 포함 형식으로 전송해야 합니다 (예: 2026-04-02T20:00:00+09:00).
     */
    private Instant endsAt;
}
