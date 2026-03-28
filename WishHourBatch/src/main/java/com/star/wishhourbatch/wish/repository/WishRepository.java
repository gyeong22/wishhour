package com.star.wishhourbatch.wish.repository;

import com.star.wishhourbatch.wish.entity.Wish;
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


}
