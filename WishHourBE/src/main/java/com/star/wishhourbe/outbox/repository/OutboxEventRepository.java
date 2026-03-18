package com.star.wishhourbe.outbox.repository;

import com.star.wishhourbe.outbox.entity.OutboxEvent;
import com.star.wishhourbe.outbox.entity.OutboxEventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface OutboxEventRepository extends JpaRepository<OutboxEvent, Long> {

    List<OutboxEvent> findTop100ByStatusAndNextRetryAtLessThanEqualOrderByIdAsc(
            OutboxEventStatus status,
            Instant nextRetryAt
    );

    List<OutboxEvent> findTop100ByStatusOrderByIdAsc(OutboxEventStatus status);

    @Query(
            value = """
                    SELECT *
                    FROM outbox_event
                    WHERE status = 'PENDING'
                      AND next_retry_at <= :now
                    ORDER BY id ASC
                    LIMIT :batchSize
                    FOR UPDATE SKIP LOCKED
                    """,
            nativeQuery = true
    )
    List<OutboxEvent> findPendingForPublishWithLock(@Param("now") Instant now, @Param("batchSize") int batchSize);
}
