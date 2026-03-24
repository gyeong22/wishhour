package com.star.wishhourbe.keyword.service;

public interface KeywordService {
    Long getOrCreateKeywordId(String keyword);
    Long getOrCreateKeywordIdWithoutEmbedding(String keyword);
    void createEmbeddingIfAbsent(Long keywordId);
}
