package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.entity.WishTargetStatsId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
// 2026-03-23 기준:
// target 통계는 현재 문서 범위에서 제외됐다.
// repository는 보류 상태의 구현 경로를 식별하기 위해 유지한다.
public interface WishTargetStatsRepository extends JpaRepository<WishTargetStats, WishTargetStatsId> {

    @Modifying
    @Query(value = """
            INSERT INTO wish_target_stats (
                event_id,
                target_id,
                wish_count,
                created_at,
                updated_at
            )
            VALUES (
                :eventId,
                :targetId,
                :amount,
                NOW(),
                NOW()
            )
            ON CONFLICT (event_id, target_id)
            DO UPDATE
            SET wish_count = wish_target_stats.wish_count + EXCLUDED.wish_count,
                updated_at = NOW()
            """, nativeQuery = true)
    void upsertIncrement(
            @Param("eventId") Long eventId,
            @Param("targetId") Long targetId,
            @Param("amount") long amount
    );

    @Query("""
            select t
            from WishTargetStats t
            where t.id.eventId = :eventId
            order by t.wishCount desc, t.id.targetId asc
            """)
    List<WishTargetStats> findTopByEventId(@Param("eventId") Long eventId, Pageable pageable);
}
