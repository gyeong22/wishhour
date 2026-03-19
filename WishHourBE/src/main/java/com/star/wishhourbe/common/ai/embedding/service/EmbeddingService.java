package com.star.wishhourbe.common.ai.embedding.service;

import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;

import java.util.List;

public interface EmbeddingService {
    EmbeddingResult embed(String text);

    // 나중에 필요하면 구현하겠시미
    List<EmbeddingResult> embedAll(List<String> texts);
}
