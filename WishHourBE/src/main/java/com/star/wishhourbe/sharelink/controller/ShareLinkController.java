package com.star.wishhourbe.sharelink.controller;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.sharelink.dto.ShareLinkCreateResponse;
import com.star.wishhourbe.sharelink.dto.ShareLinkDetailResponse;
import com.star.wishhourbe.sharelink.service.ShareLinkService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@Slf4j
@RequiredArgsConstructor
@RequestMapping("/api/v1/events")
public class ShareLinkController {

    private final ShareLinkService shareLinkService;

    @PostMapping("/{eventId}/share-links")
    public ResponseEntity<ApiResponse<ShareLinkCreateResponse>> createShareLink(
            @PathVariable Long eventId,
            @AuthenticationPrincipal UserDetailsImpl userDetails
            ) {

        Long userId = (userDetails != null) ? userDetails.getUserId() : null;
        log.info("-----------------shareLink userId: {}", userId);
        log.info("-----------------shareLink eventId: {}", eventId);

        if(userId == null) {
            throw new CustomException(ErrorCode.UNAUTHORIZED);
        }

        ShareLinkCreateResponse res = shareLinkService.createShareLink(eventId, userId);

        log.info("-----------------------shareLink result: {}", res.getShareUrl());

        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @GetMapping("/share-links/{token}")
    public ResponseEntity<ApiResponse<ShareLinkDetailResponse>> getShareLink(
            @PathVariable String token
    ) {
        ShareLinkDetailResponse res = shareLinkService.getShareLink(token);

        return ResponseEntity.ok(ApiResponse.success(res));
    }
}
