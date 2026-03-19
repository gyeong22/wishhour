package com.star.wishhourbe.common.ai.keywordextraction.service;

import com.star.wishhourbe.common.ai.keywordextraction.dto.KeywordExtractionRequest;
import com.star.wishhourbe.common.ai.keywordextraction.dto.KeywordExtractionResult;

public interface KeywordExtractionService {
    KeywordExtractionResult extract(KeywordExtractionRequest request);
}
