package com.star.wishhourbatch.keyword.service;

import com.star.wishhourbatch.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbatch.keyword.dto.KeywordExtractionResult;

public interface KeywordExtractionService {
    KeywordExtractionResult extract(KeywordExtractionRequest request);
}
