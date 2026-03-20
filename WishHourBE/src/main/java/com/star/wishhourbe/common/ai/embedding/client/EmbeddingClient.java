package com.star.wishhourbe.common.ai.embedding.client;

import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;

public interface EmbeddingClient {
    EmbeddingResult embed(String text);
}