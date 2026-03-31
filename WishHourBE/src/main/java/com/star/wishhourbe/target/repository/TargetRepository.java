package com.star.wishhourbe.target.repository;

import aj.org.objectweb.asm.commons.Remapper;
import com.star.wishhourbe.target.dto.TargetSuggestionRow;
import com.star.wishhourbe.target.entity.Target;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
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

    @Query(value = """
    SELECT
      s.targetId AS targetId,
      s.name AS name,
      s.score AS score
    FROM (
      SELECT DISTINCT ON (LOWER(TRIM(t.name)))
        t.target_id AS targetId,
        t.name AS name,
        similarity(t.name, :q) AS score,
        CASE WHEN t.name ILIKE CONCAT(:q, '%') THEN 0 ELSE 1 END AS prefix_rank
      FROM target t
      WHERE t.name % :q
         OR t.name ILIKE CONCAT('%', :q, '%')
      ORDER BY
        LOWER(TRIM(t.name)),
        CASE WHEN t.name ILIKE CONCAT(:q, '%') THEN 0 ELSE 1 END,
        similarity(t.name, :q) DESC,
        t.target_id ASC
    ) s
    ORDER BY
      s.prefix_rank ASC,
      s.score DESC,
      s.name ASC
      LIMIT :size
    """, nativeQuery = true)
    List<TargetSuggestionRow> suggest(@Param("q") String q, @Param("size") int size);

    Optional<Target> findByNameAndCategoryId(String name, Long categoryId);
}
