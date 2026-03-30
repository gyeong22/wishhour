package com.star.wishhourbe.outbox.dto;

import java.util.List;

public record WishKeywordsExtractedEvent(Long wishId, List<Long> keywordIds) {
}
