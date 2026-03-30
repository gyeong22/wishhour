package com.star.wishhourbe.report.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.report.dto.AdminReportDetailResponse;
import com.star.wishhourbe.report.dto.AdminReportWishResponse;
import com.star.wishhourbe.report.entity.Report;
import com.star.wishhourbe.report.repository.ReportRepository;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.repository.WishRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly=true)
public class ReportAdminServiceImpl implements ReportAdminService{
    private final ReportRepository reportRepository;
    private final WishRepository wishRepository;

    @Override
    public AdminReportDetailResponse getAdminReportDetail(Long reportId) {
        Report report = reportRepository.findById(reportId).orElseThrow(()->new CustomException(ErrorCode.REPORT_NOT_FOUND));
        Wish wish = wishRepository.findById(report.getWishId()).orElseThrow(()->new CustomException(ErrorCode.WISH_NOT_FOUND));

        return new AdminReportDetailResponse(
                report.getId(),
                new AdminReportWishResponse(
                        wish.getId(),
                        wish.getContent()
                ),
                report.getReporterUserId(),
                report.getReasonType(),
                report.getReasonType().getDisplayName(),
                report.getDetailReason(),
                report.getStatus(),
                report.getCreatedAt()
        );
    }
}
