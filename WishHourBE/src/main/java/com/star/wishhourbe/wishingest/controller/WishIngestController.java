package com.star.wishhourbe.wishingest.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.wishingest.dto.WishIngestAcceptedResponse;
import com.star.wishhourbe.wishingest.dto.WishIngestRequest;
import com.star.wishhourbe.wishingest.service.WishIngestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/wishes/ingest")
@RequiredArgsConstructor
public class WishIngestController {

    private final WishIngestService wishIngestService;

    @PostMapping
    public ResponseEntity<ApiResponse<WishIngestAcceptedResponse>> ingestWish(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody WishIngestRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails
            ) {
        Long wishId = wishIngestService.ingest(idempotencyKey, request, userDetails.getUserId());
        return ResponseEntity.accepted()
                .body(ApiResponse.success("소원이 상대에게 달려가고 있습니다.", new WishIngestAcceptedResponse(wishId)));
    }
}

