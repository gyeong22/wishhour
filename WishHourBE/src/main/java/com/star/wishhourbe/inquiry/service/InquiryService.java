package com.star.wishhourbe.inquiry.service;

import com.star.wishhourbe.inquiry.dto.InquiryCreateRequest;
import com.star.wishhourbe.inquiry.dto.InquiryCreateResponse;
import jakarta.validation.Valid;

public interface InquiryService {
    InquiryCreateResponse createInquiry(Long userId, @Valid InquiryCreateRequest request);
}
