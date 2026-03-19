package com.star.wishhourbe.common.ai.llm.dto;

import java.util.List;

public record LlmResult(
        String model,
        List<String> keywords,
        String rawResponse
) {}