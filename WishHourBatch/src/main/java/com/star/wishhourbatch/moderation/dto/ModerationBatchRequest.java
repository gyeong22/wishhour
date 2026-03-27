package com.star.wishhourbatch.moderation.dto;

import java.util.List;

public record ModerationBatchRequest(
        List<String> texts,
        Double threshold
) {
}
