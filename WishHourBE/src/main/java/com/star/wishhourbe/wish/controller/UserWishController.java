package com.star.wishhourbe.wish.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.global.auth.UserDetailsImpl;
import com.star.wishhourbe.wish.dto.*;
import com.star.wishhourbe.wish.service.WishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/me")
@RequiredArgsConstructor
public class UserWishController {

    private final WishService wishService;

    @GetMapping("/sentWishes")
    public ResponseEntity<ApiResponse<CursorPageResponse<SentWishDto>>> searchSentWishes(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @ModelAttribute SentWishSearchRequest request) {

        Long userId = userDetails.getUserId();
        CursorPageResponse<SentWishDto> result = wishService.searchSentWishes(userId, request);
        return ResponseEntity.ok(ApiResponse.success("내가 보낸 소원 조회 성공", result));
    }

    @GetMapping("/inbox")
    public ResponseEntity<ApiResponse<OffsetPageResponse<InboxWishDto>>> searchInboxWishes(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @ModelAttribute InboxWishSearchRequest request) {

        Long userId = userDetails.getUserId();
        OffsetPageResponse<InboxWishDto> result = wishService.searchInboxWishes(userId, request);
        return ResponseEntity.ok(ApiResponse.success("받은 소원 조회 성공", result));
    }
}
