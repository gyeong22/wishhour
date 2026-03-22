package com.star.wishhourbe.report.entity;

import com.star.wishhourbe.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 신고(Report) 엔티티
 *
 * 사용자가 부적절한 콘텐츠나 사용자를 신고합니다.
 */
@Entity
@Table(name = "report",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"wish_id", "reporter_user_id"})
})
@Getter
@NoArgsConstructor
@AttributeOverride(name="id", column=@Column(name="report_id"))
public class Report extends BaseEntity {

    @Column(name = "wish_id", nullable = false)
    private Long wishId;

    @Column(name = "reporter_user_id", nullable = false)
    private Long reporterUserId;

    @Enumerated(EnumType.STRING)
    @Column(name = "reason_type", nullable = false)
    private ReportReasonType reasonType;

    @Column(name = "detail_reason", length=200)
    private String detailReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "report_status", nullable = false)
    private ReportStatus status;

    public static Report create(
            Long wishId,
            Long reporterUserId,
            ReportReasonType reasonType,
            String detailReason
    ) {
        Report report = new Report();
        report.wishId = wishId;
        report.reporterUserId = reporterUserId;
        report.reasonType = reasonType;
        report.detailReason = detailReason;
        report.status = ReportStatus.PENDING;
        return report;
    }
}