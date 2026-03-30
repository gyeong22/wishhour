package com.star.wishhourbe.common.ai.embedding.client;

import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;

import java.util.List;

public interface EmbeddingClient {
    EmbeddingResult embed(String text);

    List<EmbeddingResult> embedAll(List<String> texts);
}
