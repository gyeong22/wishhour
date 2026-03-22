package com.star.wishhourbe.category.service;

import com.star.wishhourbe.category.dto.CategoryDetailResponse;

import java.util.List;

public interface CategoryService {

    // kjs: FE가 category 메타를 일괄 조회할 수 있도록 목록 API를 제공한다.
    List<CategoryDetailResponse> getCategories();

    // kjs: FE가 단건 category 라벨을 확인할 수 있도록 단건 API를 제공한다.
    CategoryDetailResponse getCategory(Long categoryId);
}
