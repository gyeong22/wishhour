package com.star.wishhourbe.moderation.dto;

import java.util.List;

public record ModerationBatchRequest(
        List<String> texts,
        Double threshold
) {
}
