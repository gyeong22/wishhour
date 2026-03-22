package com.star.wishhourbe.wish.repository;

import com.star.wishhourbe.wish.entity.WishKeywords;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WishKeywordRepository extends JpaRepository<WishKeywords, Long> {
}
