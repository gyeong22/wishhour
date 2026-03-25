package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.entity.WishLiveCounter;
import com.star.wishhourbe.stats.entity.WishLiveCounterId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WishLiveCounterRepository extends JpaRepository<WishLiveCounter, WishLiveCounterId> {

    @Modifying
    @Query(value = """
            INSERT INTO wish_live_counter (
                event_id,
                counter_key,
                counter_value,
                created_at,
                updated_at
            )
            VALUES (
                :eventId,
                :counterKey,
                :amount,
                NOW(),
                NOW()
            )
            ON CONFLICT ON CONSTRAINT pk_wish_live_counter
            DO UPDATE
            SET counter_value = wish_live_counter.counter_value + EXCLUDED.counter_value,
                updated_at = NOW()
            """, nativeQuery = true)
    void upsertIncrement(
            @Param("eventId") Long eventId,
            @Param("counterKey") String counterKey,
            @Param("amount") long amount
    );

    List<WishLiveCounter> findByIdEventId(Long eventId);
}
