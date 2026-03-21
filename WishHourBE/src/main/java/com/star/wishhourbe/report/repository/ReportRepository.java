package com.star.wishhourbe.report.repository;

import com.star.wishhourbe.report.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

    boolean existsByWishIdAndReporterUserId(Long wishId, Long reporterUserId);

    long countByWishId(Long wishId);
}
