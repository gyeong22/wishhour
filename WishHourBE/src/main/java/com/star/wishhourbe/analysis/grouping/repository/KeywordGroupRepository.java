package com.star.wishhourbe.analysis.grouping.repository;

import com.star.wishhourbe.analysis.grouping.entity.KeywordGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KeywordGroupRepository extends JpaRepository<KeywordGroup, Long> {
}
