package com.star.wishhourbe.wish.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.wish.dto.*;
import com.star.wishhourbe.wish.service.WishService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishes")
@RequiredArgsConstructor
@Slf4j
public class WishController {

    private final WishService wishService;

    @GetMapping
    public ResponseEntity<ApiResponse<CursorPageResponse<WishDto>>> searchWishes(
            @ModelAttribute WishSearchRequest request) {

        CursorPageResponse<WishDto> result = wishService.searchWishes(request);
        return ResponseEntity.ok(ApiResponse.success("소원 검색 성공", result));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<WishCreateResponse>> createWish(@Valid @RequestBody WishCreateRequest request) {// TODO LoginUserId
        System.out.println("=== controller 진입 ===");
        log.info("소원 생성합니다. request={}", request);

        Long wishId = wishService.createWish(request);

        System.out.println("=== controller wishId = " + wishId + " ===");
        log.info("controller wishId={}", wishId);

        return ResponseEntity.ok(ApiResponse.success("소원 생성 완료", new WishCreateResponse(wishId)));
    }

    @PostMapping("/share/{token}")
    public ResponseEntity<ApiResponse<?>> creatWishByLink(@PathVariable String token,
                                                          @Valid @RequestBody WishCreateByLinkRequest request) { // TODO LoginUserId

        Long wishId = wishService.createWishByLink(token, request);

        return ResponseEntity.ok(ApiResponse.success("소원 생성 완료", new WishCreateResponse(wishId)));
    }

    @GetMapping("/{wishId}")
    public ResponseEntity<ApiResponse<?>> getWish(@PathVariable Long wishId) {
        log.info("소원 조회합니다. wishId={}", wishId);
        WishDetailResponse wishDetail = wishService.getWish(wishId);
        log.info("wishId={}", wishDetail.getWishId());
        return ResponseEntity.ok(ApiResponse.success(wishDetail));
    }

    @PatchMapping("/{wishId}")
    public ResponseEntity<ApiResponse<?>> patchWish(@PathVariable Long wishId) {
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @DeleteMapping("/{wishId}")
    public ResponseEntity<ApiResponse<?>> deleteWish(@PathVariable Long wishId) {
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PatchMapping("/{wishId}/status")
    public ResponseEntity<ApiResponse<?>> patchWishStatus(@PathVariable Long wishId,
                                                          @Valid @RequestBody WishStatusUpdateRequest request
                                                          // TODO UserPrincipal에서 userId 꺼내서 함께 전달
                                                          ) {
        WishStatusUpdateResponse res = wishService.patchWishStatus(wishId, request, 1L);
        
        return ResponseEntity.ok(ApiResponse.success(res));
    }

    @GetMapping("/realtime")
    public ResponseEntity<ApiResponse<List<RealtimeWishDto>>> getRealtimeWishes(
            @RequestParam(defaultValue="10") int size
    ) {
        List<RealtimeWishDto> result = wishService.getRealtimeWishes(size);
        return ResponseEntity.ok(ApiResponse.success("실시간 소원 목록 조회 성공", result));
    }
}
