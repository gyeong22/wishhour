package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.entity.WishStatsTotal;
import com.star.wishhourbe.stats.entity.WishStatsTotalId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WishStatsTotalRepository extends JpaRepository<WishStatsTotal, WishStatsTotalId> {

    @Modifying
    @Query(value = """
            INSERT INTO wish_stats_total (
                event_id,
                recipient_type,
                country_id,
                category_id,
                wish_count,
                created_at,
                updated_at
            )
            VALUES (
                :eventId,
                :recipientType,
                :countryId,
                :categoryId,
                :amount,
                NOW(),
                NOW()
            )
            ON CONFLICT (event_id, recipient_type, country_id, category_id)
            DO UPDATE
            SET wish_count = wish_stats_total.wish_count + EXCLUDED.wish_count,
                updated_at = NOW()
            """, nativeQuery = true)
    void upsertIncrement(
            @Param("eventId") Long eventId,
            @Param("recipientType") String recipientType,
            @Param("countryId") Long countryId,
            @Param("categoryId") Long categoryId,
            @Param("amount") long amount
    );

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsAxisCountResponse(t.id.countryId, sum(t.wishCount))
            from WishStatsTotal t
            where t.id.eventId = :eventId
              and (:recipientType is null or t.id.recipientType = :recipientType)
              and t.id.countryId <> 0
              and t.id.categoryId = :categoryId
            group by t.id.countryId
            order by sum(t.wishCount) desc, t.id.countryId asc
            """)
    List<StatsAxisCountResponse> findCountryCounts(
            @Param("eventId") Long eventId,
            @Param("recipientType") String recipientType,
            @Param("categoryId") Long categoryId,
            Pageable pageable
    );
}
