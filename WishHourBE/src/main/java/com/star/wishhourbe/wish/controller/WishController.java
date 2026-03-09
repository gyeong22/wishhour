package com.star.wishhourbe.wish.controller;

import com.star.wishhourbe.common.response.ApiResponse;
import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.wish.dto.WishDto;
import com.star.wishhourbe.wish.dto.WishSearchRequest;
import com.star.wishhourbe.wish.service.WishService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/wishes")
@RequiredArgsConstructor
public class WishController {

    private final WishService wishService;

    @GetMapping
    public ResponseEntity<ApiResponse<CursorPageResponse<WishDto>>> searchWishes(
            @ModelAttribute WishSearchRequest request) {

        CursorPageResponse<WishDto> result = wishService.searchWishes(request);
        return ResponseEntity.ok(ApiResponse.success("소원 검색 성공", result));
    }
}
