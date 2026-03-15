package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.target.repository.TargetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TargetCategoryServiceImpl implements TargetCategoryService {

    private final TargetRepository targetRepository;

    @Override
    public String getCategoryCodeByRecipientTargetId(Long recipientTargetId) {
        return targetRepository.findCategoryCodeByTargetId(recipientTargetId)
                .orElseThrow(() -> new CustomException(ErrorCode.TARGET_NOT_FOUND));
    }
}
