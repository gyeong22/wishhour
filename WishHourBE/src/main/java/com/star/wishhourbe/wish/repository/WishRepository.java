package com.star.wishhourbe.wish.repository;

import com.star.wishhourbe.wish.entity.Wish;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Wish 엔티티 JPA Repository
 *
 * Target(비유저)에게 보내진 소원의 검색 및 조회 기능을 제공합니다.
 */
@Repository
public interface WishRepository extends JpaRepository<Wish, Long> {

    boolean existsByRecipientTargetId(Long recipientTargetId);

    // ===== 소원 검색 (오프셋 기반) =====

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND (" +
            "   :keyword = '' OR w.recipientTargetId IN (" +
            "       SELECT t.id FROM Target t " +
            "       WHERE LOWER(t.name) = LOWER(:keyword)" +
            "   )" +
            ")")
    Page<Wish> search(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND (" +
            "   :keyword = '' OR w.recipientTargetId IN (" +
            "       SELECT t.id FROM Target t " +
            "       WHERE LOWER(t.name) = LOWER(:keyword)" +
            "   )" +
            ") " +
            "AND w.countryId = :countryId")
    Page<Wish> searchWithCountry(@Param("keyword") String keyword,
                                 @Param("countryId") Long countryId,
                                 Pageable pageable);

    // ===== 내가 보낸 소원 (오프셋 기반) =====

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId")
    Page<Wish> findSentWishes(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId " +
            "AND w.content LIKE CONCAT('%', :keyword, '%')")
    Page<Wish> findSentWishesWithKeyword(@Param("userId") Long userId,
                                         @Param("keyword") String keyword,
                                         Pageable pageable);

    // ===== 나에게 온 소원 (오프셋 기반) =====

    @Query("SELECT w FROM Wish w WHERE w.recipientUserId = :userId")
    Page<Wish> findInboxWishes(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientUserId = :userId " +
            "AND w.content LIKE CONCAT('%', :keyword, '%')")
    Page<Wish> findInboxWishesWithKeyword(@Param("userId") Long userId,
                                           @Param("keyword") String keyword,
                                           Pageable pageable);

    @Query("SELECT w FROM Wish w " +
            "WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findLatestRealtimeWishes(Pageable pageable);
}
