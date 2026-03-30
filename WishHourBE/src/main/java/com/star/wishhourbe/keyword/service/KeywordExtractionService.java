package com.star.wishhourbe.keyword.service;

import com.star.wishhourbe.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbe.keyword.dto.KeywordExtractionResult;

public interface KeywordExtractionService {
    KeywordExtractionResult extract(KeywordExtractionRequest request);
}
