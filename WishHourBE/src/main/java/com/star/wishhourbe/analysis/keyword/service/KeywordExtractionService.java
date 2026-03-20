package com.star.wishhourbe.analysis.keyword.service;

import com.star.wishhourbe.analysis.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbe.analysis.keyword.dto.KeywordExtractionResult;

public interface KeywordExtractionService {
    KeywordExtractionResult extract(KeywordExtractionRequest request);
}
