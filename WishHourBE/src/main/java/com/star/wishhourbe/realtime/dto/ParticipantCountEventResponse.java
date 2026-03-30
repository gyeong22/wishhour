package com.star.wishhourbe.realtime.dto;

import java.time.Instant;

public record ParticipantCountEventResponse(
        String channel,
        long count,
        Instant timestamp
) {
}
