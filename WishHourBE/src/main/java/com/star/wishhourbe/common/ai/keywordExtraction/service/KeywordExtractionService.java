package com.star.wishhourbe.common.ai.keywordExtraction.service;

import com.star.wishhourbe.common.ai.keywordExtraction.dto.KeywordExtractionRequest;
import com.star.wishhourbe.common.ai.keywordExtraction.dto.KeywordExtractionResult;

public interface KeywordExtractionService {
    KeywordExtractionResult extract(KeywordExtractionRequest request);
}
