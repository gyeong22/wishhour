package com.star.wishhourbatch.keywordextraction.tasklet;

import com.star.wishhourbatch.common.ai.embedding.client.EmbeddingClient;
import com.star.wishhourbatch.common.ai.embedding.dto.EmbeddingResult;
import com.star.wishhourbatch.keyword.dto.KeywordExtractionRequest;
import com.star.wishhourbatch.keyword.dto.KeywordExtractionResult;
import com.star.wishhourbatch.keyword.entity.Keyword;
import com.star.wishhourbatch.keyword.entity.KeywordEmbedding;
import com.star.wishhourbatch.keyword.repository.KeywordEmbeddingRepository;
import com.star.wishhourbatch.keyword.repository.KeywordRepository;
import com.star.wishhourbatch.keyword.service.KeywordExtractionService;
import com.star.wishhourbatch.wish.entity.WishKeyword;
import com.star.wishhourbatch.wish.repository.WishKeywordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.StepContribution;
import org.springframework.batch.core.scope.context.ChunkContext;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.repeat.RepeatStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class KeywordExtractionTasklet implements Tasklet {

    private final KeywordExtractionService keywordExtractionService;
    private final KeywordRepository keywordRepository;
    private final KeywordEmbeddingRepository keywordEmbeddingRepository;
    private final WishKeywordRepository wishKeywordRepository;
    private final EmbeddingClient embeddingClient;
    private final JdbcTemplate jdbcTemplate;

    @Value("${batch.keyword-extraction.batch-size:50}")
    private int batchSize;

    @Nullable
    @Override
    public RepeatStatus execute(StepContribution contribution, ChunkContext chunkContext) {

        long snapshotMaxId = getSnapshotMaxId();
        if (snapshotMaxId == 0) {
            log.info("KeywordExtraction job skipped: no active wishes.");
            return RepeatStatus.FINISHED;
        }

        int totalProcessed = 0;
        int totalFailed = 0;

        while (true) {
            List<WishTarget> page = fetchUnprocessedPage(snapshotMaxId, batchSize);
            if (page.isEmpty()) break;

            for (WishTarget target : page) {
                try {
                    processWish(target.wishId(), target.content());
                    totalProcessed++;
                } catch (Exception e) {
                    totalFailed++;
                    log.error("KeywordExtraction failed. wishId={}", target.wishId(), e);
                }
            }
        }

        log.info("KeywordExtraction job completed. processed={}, failed={}, snapshotMaxId={}",
                totalProcessed, totalFailed, snapshotMaxId);

        return RepeatStatus.FINISHED;
    }

    private void processWish(Long wishId, String content) {
        KeywordExtractionResult result = keywordExtractionService.extract(new KeywordExtractionRequest(content));

        for (String kw : result.keywords()) {
            Long keywordId = getOrCreateKeywordId(kw);

            if (!wishKeywordRepository.existsByWishIdAndKeywordId(wishId, keywordId)) {
                wishKeywordRepository.saveAndFlush(new WishKeyword(wishId, keywordId));
            }

            createEmbeddingIfAbsent(keywordId);
        }
    }

    private Long getOrCreateKeywordId(String keyword) {
        Keyword kwd = keywordRepository.findByKeyword(keyword);
        if (kwd == null) {
            return keywordRepository.saveAndFlush(new Keyword(keyword)).getId();
        }
        return kwd.getId();
    }

    private void createEmbeddingIfAbsent(Long keywordId) {
        if (keywordEmbeddingRepository.existsByKeywordId(keywordId)) return;

        Keyword keyword = keywordRepository.findById(keywordId)
                .orElseThrow(() -> new IllegalStateException("Keyword not found: " + keywordId));

        EmbeddingResult result = embeddingClient.embed(keyword.getKeyword());

        keywordEmbeddingRepository.saveAndFlush(KeywordEmbedding.builder()
                .keywordId(keywordId)
                .embedding(result.embedding())
                .embeddingModel(result.embeddingModel())
                .build());
    }

    private long getSnapshotMaxId() {
        Long maxId = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(wish_id), 0) FROM wish WHERE status = 'ACTIVE'",
                Long.class
        );
        return maxId == null ? 0L : maxId;
    }

    /**
     * wish_keyword가 없는 ACTIVE 소원을 wish_id 오름차순으로 조회.
     * 처리 후 wish_keyword가 생기므로 다음 조회 시 자동으로 제외됨.
     */
    private List<WishTarget> fetchUnprocessedPage(long snapshotMaxId, int limit) {
        return jdbcTemplate.query(
                """
                SELECT w.wish_id, w.content
                FROM wish w
                LEFT JOIN wish_keyword wk ON w.wish_id = wk.wish_id
                WHERE w.status = 'ACTIVE'
                  AND w.wish_id <= ?
                  AND wk.wish_keyword_id IS NULL
                ORDER BY w.wish_id ASC
                LIMIT ?
                """,
                (rs, rowNum) -> new WishTarget(
                        rs.getLong("wish_id"),
                        rs.getString("content")
                ),
                snapshotMaxId,
                limit
        );
    }

    private record WishTarget(Long wishId, String content) {
    }
}
