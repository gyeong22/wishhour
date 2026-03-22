package com.star.wishhourbe.keyword.repository;

import com.star.wishhourbe.wish.entity.WishKeyword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WishKeywordRepository extends JpaRepository<WishKeyword, Long> {
}
