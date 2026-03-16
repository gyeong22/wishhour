package com.star.wishhourbe.sharelink.controller;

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
            @PathVariable Long eventId
//            @AuthenticationPrincipal UserDetailsImpl userPrincipal TODO userID로 연결
            ) {
//        Long userId = userPrincipal.getUserId();
        ShareLinkCreateResponse res = shareLinkService.createShareLink(eventId, 1L);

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
