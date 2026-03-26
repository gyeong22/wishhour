package com.star.wishhourbe.analysis.counting.repository;

import com.star.wishhourbe.analysis.counting.entity.TargetKeywordTotal;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TargetKeywordTotalRepository extends JpaRepository<TargetKeywordTotal, Long> {

    List<TargetKeywordTotal> findByTargetIdOrderByTotalCountDescKeywordIdAsc(Long targetId, Pageable pageable);

    Optional<TargetKeywordTotal> findByTargetIdAndKeywordId(Long targetId, Long keywordId);
}
