package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetCreateRequest;
import com.star.wishhourbe.target.dto.TargetDetailResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.dto.TargetUpdateRequest;
import com.star.wishhourbe.target.entity.Target;
import jakarta.validation.constraints.Size;

public interface TargetService {

    Long createTarget(TargetCreateRequest request);

    TargetDetailResponse getTarget(Long targetId);

    CursorPageResponse<TargetDetailResponse> getTargetByName(String name, String cursor, int size);

    TargetDetailResponse updateTarget(Long targetId, TargetUpdateRequest request);

    void deleteTarget(Long targetId);

    CursorPageResponse<TargetDto> searchTargets(TargetSearchRequest request);

    Long getOrCreateTargetId(String name, Long categoryId);
}
