package com.star.wishhourbe.target.repository;

import com.star.wishhourbe.target.entity.Target;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Target 엔티티 JPA Repository
 *
 * 소원 대상(연예인, 사물, 자연현상 등)에 대한 CRUD 및 조회 기능을 제공합니다.
 */
@Repository
public interface TargetRepository extends JpaRepository<Target, Long> {

}