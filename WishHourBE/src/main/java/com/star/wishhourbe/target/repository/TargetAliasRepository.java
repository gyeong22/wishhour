package com.star.wishhourbe.target.repository;

import com.star.wishhourbe.target.entity.TargetAlias;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * TargetAlias 엔티티 JPA Repository
 *
 * 소원 대상의 별칭에 대한 CRUD 및 조회 기능을 제공합니다.
 * 정규화된 별칭으로의 검색을 지원합니다.
 */
@Repository
public interface TargetAliasRepository extends JpaRepository<TargetAlias, Long> {

    /**
     * 정규화된 별칭으로 TargetAlias 조회
     *
     * @param normalizedAlias 정규화된 별칭명
     * @return 일치하는 TargetAlias (없으면 Optional.empty())
     */
    Optional<TargetAlias> findByNormalizedAlias(String normalizedAlias);
}