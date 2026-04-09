package com.star.wishhourbe.wishingest.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.wishingest.dto.WishIngestAcceptedResponse;
import com.star.wishhourbe.wishingest.dto.WishIngestRequest;
import com.star.wishhourbe.wishingest.service.WishIngestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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
@Slf4j
public class WishIngestController {
    // 소원 생성 진입점
    private final WishIngestService wishIngestService;

    @PostMapping
    public ResponseEntity<ApiResponse<WishIngestAcceptedResponse>> ingestWish(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody WishIngestRequest request,
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            jakarta.servlet.http.HttpServletRequest httpRequest
            ) {
        Long writerId = userDetails == null ? null : userDetails.getUserId();
        String clientIp = resolveClientIp(httpRequest);
        log.info("---------------------------writerId: {}", writerId);
        Long wishId = wishIngestService.ingest(idempotencyKey, request, writerId, clientIp);
        return ResponseEntity.accepted()
                .body(ApiResponse.success("소원이 상대에게 달려가고 있습니다.", new WishIngestAcceptedResponse(wishId)));
    }

    private String resolveClientIp(jakarta.servlet.http.HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isBlank()) {
            return ip.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}

