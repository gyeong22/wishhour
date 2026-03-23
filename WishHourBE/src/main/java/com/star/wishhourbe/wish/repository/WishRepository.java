package com.star.wishhourbe.wish.repository;

import com.star.wishhourbe.wish.entity.Wish;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

/**
 * Wish 엔티티 JPA Repository
 *
 * Target(비유저)에게 보내진 소원의 검색 및 조회 기능을 제공합니다.
 */
@Repository
public interface WishRepository extends JpaRepository<Wish, Long> {

    boolean existsByRecipientTargetId(Long recipientTargetId);

    // ===== 첫 페이지 (cursor 없음) =====

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> searchFirstPageDesc(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "ORDER BY w.createdAt ASC, w.id ASC")
    List<Wish> searchFirstPageAsc(@Param("keyword") String keyword, Pageable pageable);

    // ===== 다음 페이지 (cursor 있음) =====

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND (w.createdAt < :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id < :cursorId)) " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> searchNextPageDesc(@Param("keyword") String keyword,
                                  @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                  @Param("cursorId") Long cursorId,
                                  Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND (w.createdAt > :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id > :cursorId)) " +
            "ORDER BY w.createdAt ASC, w.id ASC")
    List<Wish> searchNextPageAsc(@Param("keyword") String keyword,
                                 @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                 @Param("cursorId") Long cursorId,
                                 Pageable pageable);

    // ===== countryId 필터 포함 - 첫 페이지 =====

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND w.countryId = :countryId " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> searchFirstPageDescWithCountry(@Param("keyword") String keyword,
                                              @Param("countryId") Long countryId,
                                              Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND w.countryId = :countryId " +
            "ORDER BY w.createdAt ASC, w.id ASC")
    List<Wish> searchFirstPageAscWithCountry(@Param("keyword") String keyword,
                                             @Param("countryId") Long countryId,
                                             Pageable pageable);

    // ===== countryId 필터 포함 - 다음 페이지 =====

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND w.countryId = :countryId " +
            "AND (w.createdAt < :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id < :cursorId)) " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> searchNextPageDescWithCountry(@Param("keyword") String keyword,
                                             @Param("countryId") Long countryId,
                                             @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                             @Param("cursorId") Long cursorId,
                                             Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.recipientType = 'TARGET' " +
            "AND w.status = 'ACTIVE' " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND w.countryId = :countryId " +
            "AND (w.createdAt > :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id > :cursorId)) " +
            "ORDER BY w.createdAt ASC, w.id ASC")
    List<Wish> searchNextPageAscWithCountry(@Param("keyword") String keyword,
                                            @Param("countryId") Long countryId,
                                            @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                            @Param("cursorId") Long cursorId,
                                            Pageable pageable);

    // ===== 내가 보낸 소원 - 전체 조회 (keyword 없음) =====

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findSentWishesFirstPage(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId " +
            "AND (w.createdAt < :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id < :cursorId)) " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findSentWishesNextPage(@Param("userId") Long userId,
                                      @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                      @Param("cursorId") Long cursorId,
                                      Pageable pageable);

    // ===== 내가 보낸 소원 - keyword 검색 =====

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findSentWishesFirstPageWithKeyword(@Param("userId") Long userId,
                                                   @Param("keyword") String keyword,
                                                   Pageable pageable);

    @Query("SELECT w FROM Wish w WHERE w.writerUserId = :userId " +
            "AND w.content LIKE CONCAT('%', :keyword, '%') " +
            "AND (w.createdAt < :cursorCreatedAt OR (w.createdAt = :cursorCreatedAt AND w.id < :cursorId)) " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findSentWishesNextPageWithKeyword(@Param("userId") Long userId,
                                                  @Param("keyword") String keyword,
                                                  @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                                  @Param("cursorId") Long cursorId,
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
            "WHERE w.recipientType = com.star.wishhourbe.wish.entity.RecipientType.TARGET " +
            "AND w.status = com.star.wishhourbe.wish.entity.WishStatus.ACTIVE " +
            "ORDER BY w.createdAt DESC, w.id DESC")
    List<Wish> findLatestRealtimeWishes(Pageable pageable);
}
