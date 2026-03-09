package com.star.wishhourbe.report.repository;

import com.star.wishhourbe.report.entity.Report;
import com.star.wishhourbe.report.entity.ReportCategory;
import com.star.wishhourbe.report.entity.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {

}
