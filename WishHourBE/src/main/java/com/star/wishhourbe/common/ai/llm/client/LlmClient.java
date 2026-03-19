package com.star.wishhourbe.common.ai.llm.client;

import com.star.wishhourbe.common.ai.llm.dto.LlmResult;

public interface LlmClient {
    public LlmResult callLlm(String text);
}