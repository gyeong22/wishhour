package com.star.wishhourbe.target.service;

import com.star.wishhourbe.target.dto.TargetDto;

import java.util.List;

public interface TargetCategoryService {

    String getCategoryCodeByRecipientTargetId(Long recipientTargetId);

    List<TargetDto> getTargetsByCategoryCode(String categoryCode);
}
