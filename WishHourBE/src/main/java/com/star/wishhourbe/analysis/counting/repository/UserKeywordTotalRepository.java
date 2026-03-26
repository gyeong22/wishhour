package com.star.wishhourbe.analysis.counting.repository;

import com.star.wishhourbe.analysis.counting.entity.UserKeywordTotal;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserKeywordTotalRepository extends JpaRepository<UserKeywordTotal, Long> {

    List<UserKeywordTotal> findByUserIdOrderByTotalCountDescKeywordIdAsc(Long userId, Pageable pageable);

    Optional<UserKeywordTotal> findByUserIdAndKeywordId(Long userId, Long keywordId);
}
