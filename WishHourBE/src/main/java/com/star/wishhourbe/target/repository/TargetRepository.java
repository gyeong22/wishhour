package com.star.wishhourbe.target.repository;

import com.star.wishhourbe.target.entity.Target;
import jakarta.validation.constraints.Size;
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

    List<Target> findByNameOrderByIdAsc(String name, Pageable pageable);

    List<Target> findByNameAndIdGreaterThanOrderByIdAsc(String name, Long cursorId, Pageable pageable);

//    @Query("SELECT t.categoryCode FROM Target t WHERE t.id = :targetId")
//    Optional<String> findCategoryCodeByTargetId(@Param("targetId") Long targetId);

//    List<Target> findAllByCategoryCodeOrderByNameAscIdAsc(String categoryCode);

    /**
     * 커서 없이 첫 페이지 조회 (ASC)
     */
    @Query("SELECT t FROM Target t WHERE t.name LIKE CONCAT(:keyword, '%') ORDER BY t.name ASC, t.id ASC")
    List<Target> searchFirstPageAsc(@Param("keyword") String keyword, Pageable pageable);

    /**
     * 커서 기반 다음 페이지 조회 (ASC)
     * 타이브레이커: name이 같으면 id로 정렬
     */
    @Query("SELECT t FROM Target t WHERE t.name LIKE CONCAT(:keyword, '%') " +
            "AND (t.name > :cursorName OR (t.name = :cursorName AND t.id > :cursorId)) " +
            "ORDER BY t.name ASC, t.id ASC")
    List<Target> searchNextPageAsc(@Param("keyword") String keyword,
                                   @Param("cursorName") String cursorName,
                                   @Param("cursorId") Long cursorId,
                                   Pageable pageable);

    /**
     * 커서 없이 첫 페이지 조회 (DESC)
     */
    @Query("SELECT t FROM Target t WHERE t.name LIKE CONCAT(:keyword, '%') ORDER BY t.name DESC, t.id DESC")
    List<Target> searchFirstPageDesc(@Param("keyword") String keyword, Pageable pageable);

    /**
     * 커서 기반 다음 페이지 조회 (DESC)
     */
    @Query("SELECT t FROM Target t WHERE t.name LIKE CONCAT(:keyword, '%') " +
            "AND (t.name < :cursorName OR (t.name = :cursorName AND t.id < :cursorId)) " +
            "ORDER BY t.name DESC, t.id DESC")
    List<Target> searchNextPageDesc(@Param("keyword") String keyword,
                                    @Param("cursorName") String cursorName,
                                    @Param("cursorId") Long cursorId,
                                    Pageable pageable);

    Optional<Target> findByName(String name);

    Target getTargetById(Long recipientTargetId);
}
