package com.star.wishhourbe.report.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.report.dto.ReportDetailResponse;
import com.star.wishhourbe.report.dto.ReportWishResponse;
import com.star.wishhourbe.report.entity.Report;
import com.star.wishhourbe.report.repository.ReportRepository;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.repository.WishRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {
    private final ReportRepository reportRepository;
    private final WishRepository wishRepository;

    @Override
    public ReportDetailResponse getMyReportDetail(Long reportId, Long loginUserId) {

        Report report = reportRepository.findById(reportId).orElseThrow(()->new CustomException(ErrorCode.REPORT_NOT_FOUND));

        if(!report.getReporterUserId().equals(loginUserId)){
            throw new CustomException(ErrorCode.FORBIDDEN);
        }

        Wish wish = wishRepository.findById(report.getWishId()).orElseThrow(()->new CustomException(ErrorCode.WISH_NOT_FOUND));

        return new ReportDetailResponse(
                report.getId(),
                new ReportWishResponse(
                        wish.getId(),
                        wish.getContent()
                ),
                report.getReason(),
                report.getStatus(),
                report.getCreatedAt()
        );
    }
}
