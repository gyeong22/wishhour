package com.star.wishhourbe.keyword.repository;

import com.star.wishhourbe.keyword.entity.KeywordEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KeywordEmbeddingRepository extends JpaRepository<KeywordEmbedding, Long> {
    boolean existsByKeywordId(Long keywordId);
}
