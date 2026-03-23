package com.star.wishhourbe.target.repository;

import com.star.wishhourbe.target.entity.Target;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Target 엔티티 JPA Repository
 *
 * 소원 대상(연예인, 사물, 자연현상 등)에 대한 CRUD 및 조회 기능을 제공합니다.
 */
@Repository
public interface TargetRepository extends JpaRepository<Target, Long> {

    // ===== 이름으로 조회 (오프셋 기반) =====

    Page<Target> findAllByName(String name, Pageable pageable);

    // ===== 키워드 검색 (오프셋 기반) =====

    @Query("SELECT t FROM Target t WHERE t.name LIKE CONCAT(:keyword, '%')")
    Page<Target> search(@Param("keyword") String keyword, Pageable pageable);

    Optional<Target> findByName(String name);

    Target getTargetById(Long recipientTargetId);
}
