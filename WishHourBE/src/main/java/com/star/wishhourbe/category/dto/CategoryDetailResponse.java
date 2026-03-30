package com.star.wishhourbe.category.dto;

// kjs: stats category 집계 화면에서 categoryId -> categoryName 매핑에 사용한다.
public record CategoryDetailResponse(
        Long categoryId,
        String categoryName
) {
}
