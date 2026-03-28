package com.star.wishhourbatch.keywordcounting.writer;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import com.star.wishhourbatch.common.repository.KeywordCountJdbcRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.item.Chunk;
import org.springframework.batch.item.ItemWriter;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * chunk 단위로 UserKeywordTotal, TargetKeywordTotal에 UPSERT
 * - recipient_type=USER → UserKeywordTotal
 * - recipient_type=TARGET → TargetKeywordTotal
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class KeywordCountItemWriter implements ItemWriter<KeywordCountRow> {

    private final KeywordCountJdbcRepository repository;

    @Override
    public void write(Chunk<? extends KeywordCountRow> chunk) {
        List<KeywordCountRow> userRows = chunk.getItems().stream()
                .map(r -> (KeywordCountRow) r)
                .filter(r -> "USER".equals(r.recipientType()))
                .filter(r -> r.recipientUserId() != null)
                .toList();

        List<KeywordCountRow> targetRows = chunk.getItems().stream()
                .map(r -> (KeywordCountRow) r)
                .filter(r -> "TARGET".equals(r.recipientType()))
                .filter(r -> r.recipientTargetId() != null)
                .toList();

        if (!userRows.isEmpty()) {
            repository.batchUpsertUserKeywordTotal(userRows);
            log.debug("UserKeywordTotal upsert: {}건", userRows.size());
        }

        if (!targetRows.isEmpty()) {
            repository.batchUpsertTargetKeywordTotal(targetRows);
            log.debug("TargetKeywordTotal upsert: {}건", targetRows.size());
        }
    }
}
