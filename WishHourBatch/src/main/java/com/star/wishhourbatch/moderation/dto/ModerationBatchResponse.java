package com.star.wishhourbatch.moderation.dto;

import java.util.List;

public record ModerationBatchResponse(
        Integer count,
        List<ModerationResultItem> results
) {
}
