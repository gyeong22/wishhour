package com.star.wishhourbatch.keyword.repository;

import com.star.wishhourbatch.keyword.entity.KeywordEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KeywordEmbeddingRepository extends JpaRepository<KeywordEmbedding, Long> {
    boolean existsByKeywordId(Long keywordId);
}
