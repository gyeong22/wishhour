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
// 전체 타겟 TOP 및 카테고리별 타겟 TOP 조회용 aggregate repository.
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

    @Query("""
            select t
            from WishTargetStats t
            join Target target
              on target.id = t.id.targetId
            where t.id.eventId = :eventId
              and target.categoryId = :categoryId
            order by t.wishCount desc, t.id.targetId asc
            """)
    List<WishTargetStats> findTopByEventIdAndCategoryId(
            @Param("eventId") Long eventId,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );
}
