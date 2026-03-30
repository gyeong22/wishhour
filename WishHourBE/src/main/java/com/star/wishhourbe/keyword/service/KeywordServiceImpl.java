package com.star.wishhourbe.keyword.service;

import com.star.wishhourbe.common.ai.embedding.dto.EmbeddingResult;
import com.star.wishhourbe.common.ai.embedding.service.EmbeddingService;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.keyword.entity.Keyword;
import com.star.wishhourbe.keyword.entity.KeywordEmbedding;
import com.star.wishhourbe.keyword.repository.KeywordEmbeddingRepository;
import com.star.wishhourbe.keyword.repository.KeywordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class KeywordServiceImpl implements KeywordService {
    private final KeywordRepository keywordRepository;
    private final KeywordEmbeddingRepository keywordEmbeddingRepository;
    private final EmbeddingService embeddingService;

    @Override
    public Long getOrCreateKeywordId(String keyword) {
        Long keywordId = getOrCreateKeywordIdWithoutEmbedding(keyword);
        createEmbeddingIfAbsent(keywordId);
        return keywordId;
    }

    @Override
    public Long getOrCreateKeywordIdWithoutEmbedding(String keyword) {
        Keyword kwd = keywordRepository.findByKeyword(keyword);

        // 없으면 새로 넣기
        if(kwd == null) {
            Keyword savedKeyword = keywordRepository.save(new Keyword(keyword));
            return savedKeyword.getId();
        }

        return kwd.getId();
    }

    @Override
    public void createEmbeddingIfAbsent(Long keywordId) {
        if (keywordEmbeddingRepository.existsByKeywordId(keywordId)) {
            return;
        }

        Keyword keyword = keywordRepository.findById(keywordId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));

        EmbeddingResult result = embeddingService.embed(keyword.getKeyword());

        KeywordEmbedding embedding = KeywordEmbedding.builder()
                .keywordId(keywordId)
                .embedding(result.embedding())
                .embeddingModel(result.embeddingModel())
                .build();

        keywordEmbeddingRepository.save(embedding);
    }
}
