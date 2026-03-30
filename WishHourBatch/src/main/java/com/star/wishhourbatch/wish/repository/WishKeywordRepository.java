package com.star.wishhourbatch.wish.repository;

import com.star.wishhourbatch.wish.entity.WishKeyword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WishKeywordRepository extends JpaRepository<WishKeyword, Long> {
    boolean existsByWishIdAndKeywordId(Long wishId, Long keywordId);
}
