package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.entity.WishStatsHourly;
import com.star.wishhourbe.stats.entity.WishStatsHourlyId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface WishStatsHourlyRepository extends JpaRepository<WishStatsHourly, WishStatsHourlyId> {

    @Modifying
    @Query(value = """
            INSERT INTO wish_stats_hourly (
                event_id,
                recipient_type,
                bucket_hour,
                country_id,
                category_id,
                wish_count,
                created_at,
                updated_at
            )
            VALUES (
                :eventId,
                :recipientType,
                :bucketHour,
                :countryId,
                :categoryId,
                :amount,
                NOW(),
                NOW()
            )
            ON CONFLICT (event_id, recipient_type, bucket_hour, country_id, category_id)
            DO UPDATE
            SET wish_count = wish_stats_hourly.wish_count + EXCLUDED.wish_count,
                updated_at = NOW()
            """, nativeQuery = true)
    void upsertIncrement(
            @Param("eventId") Long eventId,
            @Param("recipientType") String recipientType,
            @Param("bucketHour") Instant bucketHour,
            @Param("countryId") Long countryId,
            @Param("categoryId") Long categoryId,
            @Param("amount") long amount
    );

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsHourlyPointResponse(h.id.bucketHour, sum(h.wishCount))
            from WishStatsHourly h
            where h.id.eventId = :eventId
              and (:recipientType is null or h.id.recipientType = :recipientType)
              and h.id.countryId = :countryId
              and h.id.categoryId = :categoryId
              and h.id.bucketHour between :from and :to
            group by h.id.bucketHour
            order by h.id.bucketHour asc
            """)
    List<StatsHourlyPointResponse> findHourlyTrend(
            @Param("eventId") Long eventId,
            @Param("recipientType") String recipientType,
            @Param("countryId") Long countryId,
            @Param("categoryId") Long categoryId,
            @Param("from") Instant from,
            @Param("to") Instant to
    );

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsAxisCountResponse(h.id.countryId, sum(h.wishCount))
            from WishStatsHourly h
            where h.id.eventId = :eventId
              and (:recipientType is null or h.id.recipientType = :recipientType)
              and h.id.countryId <> 0
              and h.id.categoryId = 0
            group by h.id.countryId
            order by sum(h.wishCount) desc, h.id.countryId asc
            """)
    List<StatsAxisCountResponse> findCountryCounts(
            @Param("eventId") Long eventId,
            @Param("recipientType") String recipientType
    );

    @Query("""
            select new com.star.wishhourbe.stats.dto.StatsAxisCountResponse(h.id.categoryId, sum(h.wishCount))
            from WishStatsHourly h
            where h.id.eventId = :eventId
              and (:recipientType is null or h.id.recipientType = :recipientType)
              and h.id.countryId = :countryId
              and h.id.categoryId <> 0
            group by h.id.categoryId
            order by sum(h.wishCount) desc, h.id.categoryId asc
            """)
    List<StatsAxisCountResponse> findCategoryCounts(
            @Param("eventId") Long eventId,
            @Param("countryId") Long countryId,
            @Param("recipientType") String recipientType
    );
}
