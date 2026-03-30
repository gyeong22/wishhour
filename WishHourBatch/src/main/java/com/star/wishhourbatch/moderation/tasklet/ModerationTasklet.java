package com.star.wishhourbatch.moderation.tasklet;

import com.star.wishhourbatch.cursor.entity.BatchCursor;
import com.star.wishhourbatch.cursor.repository.BatchCursorRepository;
import com.star.wishhourbatch.moderation.dto.ModerationBatchResponse;
import com.star.wishhourbatch.moderation.service.ModerationService;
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
import java.util.stream.IntStream;

@Slf4j
@Component
@RequiredArgsConstructor
public class ModerationTasklet implements Tasklet {

    private static final String JOB_NAME = "moderationJob";

    private final ModerationService moderationService;
    private final BatchCursorRepository batchCursorRepository;
    private final JdbcTemplate jdbcTemplate;

    @Value("${batch.moderation.batch-size:200}")
    private int batchSize;

    @Value("${batch.moderation.threshold:0.9}")
    private double threshold;

    @Nullable
    @Override
    public RepeatStatus execute(StepContribution contribution, ChunkContext chunkContext) {

        // TODO: call moderation and handle response

        BatchCursor cursor = batchCursorRepository.findById(JOB_NAME)
                .orElseGet(() -> batchCursorRepository.save(new BatchCursor(JOB_NAME, 0L)));

        long lastProcessedId = cursor.getLastProcessedId();
        long snapshotMaxId = getSnapshotMaxId();

        if (snapshotMaxId <= lastProcessedId) {
            log.info("Moderation job skipped: no new wishes. lastProcessedId={}, snapshotMaxId= {}",
                    lastProcessedId, snapshotMaxId);
            return RepeatStatus.FINISHED;
        }

        int totalProcessed = 0;

        while (true) {
            List<WishModerationTarget> page = fetchPage(lastProcessedId, snapshotMaxId, batchSize);
            if (page.isEmpty()) {
                break;
            }

            List<String> texts = page.stream().map(WishModerationTarget::text).toList();
            List<Long> wishIds = page.stream().map(WishModerationTarget::wishId).toList();

            ModerationBatchResponse res = moderationService.scoreBatch(texts, threshold, wishIds);

            IntStream.range(0, Math.min(res.results().size(), wishIds.size()))
                    .filter(i -> Boolean.TRUE.equals(res.results().get(i).is_abusive()))
                    .forEach(i -> {
                        Long wishId = wishIds.get(i);
                        log.info("욕설 내용: {}", res.results().get(i).text());
                        jdbcTemplate.update(
                                "UPDATE wish SET status = 'HIDDEN' WHERE wish_id = ?",
                                wishId
                        );
                        log.info("욕설이 포함된 소원: wishId={}", wishId);
                    });

            lastProcessedId = wishIds.get(wishIds.size() - 1);
            cursor.updateLastProcessedId(lastProcessedId);
            batchCursorRepository.save(cursor);

            totalProcessed += wishIds.size();
        }

        log.info("Moderation job completed. processedCount={}, lastProcessedId={}, snapshotMaxId={}",
                totalProcessed, lastProcessedId, snapshotMaxId);

        return RepeatStatus.FINISHED;
    }

    private long getSnapshotMaxId() {
        Long maxId = jdbcTemplate.queryForObject(
                "SELECT COALESCE(MAX(wish_id), 0) FROM wish WHERE recipient_target_id IS NULL",
                Long.class
        );
        return maxId == null ? 0L : maxId;
    }

    private List<WishModerationTarget> fetchPage(long lastProcessedId, long snapshotMaxId, int limit) {
        return jdbcTemplate.query(
                """
                SELECT wish_id, content
                FROM wish
                WHERE wish_id > ?
                  AND wish_id <= ?
                  AND recipient_target_id IS NULL
                ORDER BY wish_id ASC
                LIMIT ?
                """,
                (rs, rowNum) -> new WishModerationTarget(
                        rs.getLong("wish_id"),
                        rs.getString("content")
                ),
                lastProcessedId,
                snapshotMaxId,
                limit
        );
    }

    private record WishModerationTarget(Long wishId, String text) {
    }
}
