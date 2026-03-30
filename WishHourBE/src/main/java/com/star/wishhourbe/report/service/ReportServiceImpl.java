package com.star.wishhourbe.report.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.report.dto.ReportCreateRequest;
import com.star.wishhourbe.report.dto.ReportCreateResponse;
import com.star.wishhourbe.report.dto.ReportDetailResponse;
import com.star.wishhourbe.report.dto.ReportWishResponse;
import com.star.wishhourbe.report.entity.Report;
import com.star.wishhourbe.report.entity.ReportReasonType;
import com.star.wishhourbe.report.repository.ReportRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import com.star.wishhourbe.wish.repository.WishRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {
    private static final Long TARGET_WISH_REPORT_THRESHOLD = 3L;

    private final ReportRepository reportRepository;
    private final WishRepository wishRepository;

    @Override
    @Transactional(readOnly = true)
    public ReportDetailResponse getMyReportDetail(Long reportId, Long loginUserId) {

        Report report = reportRepository.findById(reportId)
                .orElseThrow(()->new CustomException(ErrorCode.REPORT_NOT_FOUND));

        if(!report.getReporterUserId().equals(loginUserId)){
            throw new CustomException(ErrorCode.FORBIDDEN);
        }

        Wish wish = wishRepository.findById(report.getWishId())
                .orElseThrow(()->new CustomException(ErrorCode.WISH_NOT_FOUND));

        return new ReportDetailResponse(
                report.getId(),
                new ReportWishResponse(
                        wish.getId(),
                        wish.getContent()
                ),
                report.getReasonType(),
                report.getReasonType().getDisplayName(),
                report.getDetailReason(),
                report.getStatus(),
                report.getCreatedAt()
        );
    }

    @Override
    @Transactional
    public ReportCreateResponse createReport(Long wishId, Long reporterUserId, ReportCreateRequest request) {
        Wish wish = wishRepository.findById(wishId)
                .orElseThrow(()->new CustomException(ErrorCode.WISH_NOT_FOUND));

        if(wish.getStatus()== WishStatus.DELETED) {
            throw new CustomException(ErrorCode.WISH_NOT_REPORTABLE);
        }

        if (wish.getStatus() == WishStatus.HIDDEN) {
            throw new CustomException(ErrorCode.WISH_NOT_REPORTABLE);
        }

        if (wish.getWriterUserId() != null && wish.getWriterUserId().equals(reporterUserId)) {
            throw new CustomException(ErrorCode.CANNOT_REPORT_OWN_WISH);
        }

        if (request.reasonType() == ReportReasonType.OTHER &&
                (request.detailReason() == null || request.detailReason().isBlank())) {
            throw new CustomException(ErrorCode.DETAIL_REASON_REQUIRED);
        }

        // 한 소원에 대해 한 번만 신고 가능
        if (reportRepository.existsByWishIdAndReporterUserId(wishId, reporterUserId)) {
            throw new CustomException(ErrorCode.ALREADY_REPORTED);
        }

        String detailReason = normalizeDetailReason(request.detailReason());
        Report report;

        try {
            report = reportRepository.save(
                    Report.create(
                            wishId,
                            reporterUserId,
                            request.reasonType(),
                            detailReason
                    )
            );
        } catch (DataIntegrityViolationException e) {
            throw new CustomException(ErrorCode.ALREADY_REPORTED);
        }

        // REPORTED 상태 변경
        if (wish.getStatus() != WishStatus.REPORTED) {
            // user 소원인 경우 바로 상태 변경
            if (wish.getRecipientType() == RecipientType.USER) {
                wish.updateStatus(WishStatus.REPORTED);

                // target 소원인 경우 누적 반영해 변경
            } else if (wish.getRecipientType() == RecipientType.TARGET) {
                long reportCount = reportRepository.countByWishId(wishId);
                if (reportCount >= TARGET_WISH_REPORT_THRESHOLD) {
                    wish.updateStatus(WishStatus.REPORTED);
                }
            } else {
                throw new CustomException(ErrorCode.INVALID_RECIPIENT_TYPE);
            }
        }

        return new ReportCreateResponse(
                report.getId(),
                report.getWishId(),
                report.getStatus(),
                report.getCreatedAt()
        );
    }

    // "    " < 이런 경우 null로 처리
    private String normalizeDetailReason(String detailReason) {
        if (detailReason == null) {
            return null;
        }

        String trimmed = detailReason.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

}
