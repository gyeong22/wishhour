package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.entity.WishTargetStatsId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WishTargetStatsRepository extends JpaRepository<WishTargetStats, WishTargetStatsId> {

    @Query("""
            select t
            from WishTargetStats t
            where t.id.eventId = :eventId
            order by t.wishCount desc, t.id.targetId asc
            """)
    List<WishTargetStats> findTopByEventId(@Param("eventId") Long eventId, Pageable pageable);
}
