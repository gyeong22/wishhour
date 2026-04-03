package com.star.wishhourbatch.keyword.dto;

import java.util.List;

public record KeywordExtractionResult(
        List<String> keywords,
        String rawLlmResponse
) {
}
