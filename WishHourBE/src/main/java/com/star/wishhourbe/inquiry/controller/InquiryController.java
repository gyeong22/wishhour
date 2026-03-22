package com.star.wishhourbe.inquiry.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.inquiry.dto.InquiryCreateRequest;
import com.star.wishhourbe.inquiry.dto.InquiryCreateResponse;
import com.star.wishhourbe.inquiry.service.InquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/support/inquiries")
public class InquiryController {
    private final InquiryService inquiryService;

    @PostMapping
    public ResponseEntity<ApiResponse<InquiryCreateResponse>> createInquiry(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody InquiryCreateRequest request
            ) {
        Long userId = (userDetails != null) ? userDetails.getUserId() : null;
        InquiryCreateResponse response = inquiryService.createInquiry(userId, request);

        return ResponseEntity.ok(ApiResponse.success("문의 생성 완료.", response));


    }
}
