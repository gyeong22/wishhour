package com.star.wishhourbe.inquiry.dto;

import com.star.wishhourbe.inquiry.entity.Inquiry;
import com.star.wishhourbe.inquiry.entity.InquiryStatus;

import java.time.Instant;

public record InquiryCreateResponse(
        Long inquiryId,
        String content,
        InquiryStatus status,
        Instant createdAt
) {
    public static InquiryCreateResponse from(Inquiry inquiry) {
        return new InquiryCreateResponse(
                inquiry.getId(),
                inquiry.getContent(),
                inquiry.getStatus(),
                inquiry.getCreatedAt()
        );
    }
}
