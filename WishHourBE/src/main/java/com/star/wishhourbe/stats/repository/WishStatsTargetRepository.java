package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.entity.WishStatsTarget;
import com.star.wishhourbe.stats.entity.WishStatsTargetId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
// 전체 타겟 TOP 및 카테고리별 타겟 TOP 조회용 aggregate repository.
public interface WishStatsTargetRepository extends JpaRepository<WishStatsTarget, WishStatsTargetId> {

    @Modifying
    @Query(value = """
            INSERT INTO wish_stats_target (
                event_id,
                category_id,
                target_id,
                wish_count,
                created_at,
                updated_at
            )
            VALUES (
                :eventId,
                :categoryId,
                :targetId,
                :amount,
                NOW(),
                NOW()
            )
            ON CONFLICT (event_id, category_id, target_id)
            DO UPDATE
            SET wish_count = wish_stats_target.wish_count + EXCLUDED.wish_count,
                updated_at = NOW()
            """, nativeQuery = true)
    void upsertIncrement(
            @Param("eventId") Long eventId,
            @Param("categoryId") Long categoryId,
            @Param("targetId") Long targetId,
            @Param("amount") long amount
    );

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsTargetCountResponse(
                t.id.targetId,
                sum(t.wishCount)
            )
            from WishStatsTarget t
            where t.id.eventId = :eventId
            group by t.id.targetId
            order by sum(t.wishCount) desc, t.id.targetId asc
            """)
    List<StatsTargetCountResponse> findTopCountsByEventId(@Param("eventId") Long eventId, Pageable pageable);

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsTargetCountResponse(
                t.id.targetId,
                t.wishCount
            )
            from WishStatsTarget t
            where t.id.eventId = :eventId
              and t.id.categoryId = :categoryId
            order by t.wishCount desc, t.id.targetId asc
            """)
    List<StatsTargetCountResponse> findTopCountsByEventIdAndCategoryId(
            @Param("eventId") Long eventId,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );
}
