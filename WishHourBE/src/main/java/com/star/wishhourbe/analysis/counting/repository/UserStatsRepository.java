package com.star.wishhourbe.analysis.counting.repository;

import com.star.wishhourbe.analysis.counting.entity.UserStats;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserStatsRepository extends JpaRepository<UserStats, Long> {

    List<UserStats> findByUserIdAndEventIdOrderByRankAscGroupIdAsc(
            Long userId,
            Long eventId,
            Pageable pageable
    );
}

