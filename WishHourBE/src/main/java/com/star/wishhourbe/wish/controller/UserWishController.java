package com.star.wishhourbe.wish.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.wish.dto.*;
import com.star.wishhourbe.wish.service.WishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/me")
@RequiredArgsConstructor
public class UserWishController {

    private final WishService wishService;

    // TODO: 인증 구현 후 @AuthenticationPrincipal로 userId 획득하도록 변경 필요
    //       현재는 임시로 @RequestParam으로 userId를 받음
    @GetMapping("/sentWishes")
    public ResponseEntity<ApiResponse<CursorPageResponse<SentWishDto>>> searchSentWishes(
            @RequestParam Long userId,
            @ModelAttribute SentWishSearchRequest request) {

        CursorPageResponse<SentWishDto> result = wishService.searchSentWishes(userId, request);
        return ResponseEntity.ok(ApiResponse.success("내가 보낸 소원 조회 성공", result));
    }

    // TODO: 인증 구현 후 @AuthenticationPrincipal로 userId 획득하도록 변경 필요
    //       현재는 임시로 @RequestParam으로 userId를 받음
    @GetMapping("/inbox")
    public ResponseEntity<ApiResponse<OffsetPageResponse<InboxWishDto>>> searchInboxWishes(
            @RequestParam Long userId,
            @ModelAttribute InboxWishSearchRequest request) {

        OffsetPageResponse<InboxWishDto> result = wishService.searchInboxWishes(userId, request);
        return ResponseEntity.ok(ApiResponse.success("받은 소원 조회 성공", result));
    }
}
