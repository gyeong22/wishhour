package com.star.wishhourbe.stats.repository;

import com.star.wishhourbe.stats.entity.WishStatsSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WishStatsSourceRepository extends JpaRepository<WishStatsSource, Long> {

    long countByEventIdAndCountedTrue(Long eventId);
}
