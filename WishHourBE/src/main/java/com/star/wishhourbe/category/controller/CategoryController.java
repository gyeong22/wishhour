package com.star.wishhourbe.category.controller;

import com.star.wishhourbe.category.dto.CategoryDetailResponse;
import com.star.wishhourbe.category.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public List<CategoryDetailResponse> categories() {
        // kjs: stats FE에서 category 라벨 매핑용으로 사용하는 메타 목록 API
        return categoryService.getCategories();
    }

    @GetMapping("/{categoryId}")
    public CategoryDetailResponse category(@PathVariable Long categoryId) {
        // kjs: stats FE에서 필요한 category 단건 메타 API
        return categoryService.getCategory(categoryId);
    }
}
