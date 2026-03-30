package com.star.wishhourbe.category.service;

import com.star.wishhourbe.category.dto.CategoryDetailResponse;
import com.star.wishhourbe.category.entity.Category;
import com.star.wishhourbe.category.repository.CategoryRepository;
import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    @Override
    public List<CategoryDetailResponse> getCategories() {
        // kjs: stats 화면에서 사용할 category 메타 목록을 ID 오름차순으로 고정한다.
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public CategoryDetailResponse getCategory(Long categoryId) {
        // kjs: 현재는 별도 category 에러코드 대신 공통 NOT_FOUND를 사용한다.
        return categoryRepository.findById(categoryId)
                .map(this::toResponse)
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }

    private CategoryDetailResponse toResponse(Category category) {
        return new CategoryDetailResponse(category.getId(), category.getName());
    }
}
