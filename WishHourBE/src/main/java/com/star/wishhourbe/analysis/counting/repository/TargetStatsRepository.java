package com.star.wishhourbe.analysis.counting.repository;

import com.star.wishhourbe.analysis.counting.entity.TargetStats;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TargetStatsRepository extends JpaRepository<TargetStats, Long> {

    List<TargetStats> findByStatsTypeOrderByRankAscEntityValueAsc(String statsType, Pageable pageable);

    List<TargetStats> findByStatsTypeAndEventIdOrderByRankAscEntityValueAsc(
            String statsType,
            Long eventId,
            Pageable pageable
    );
}

