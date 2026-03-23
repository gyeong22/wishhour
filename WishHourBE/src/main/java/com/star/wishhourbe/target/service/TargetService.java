package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.TargetCreateRequest;
import com.star.wishhourbe.target.dto.TargetDetailResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;
import com.star.wishhourbe.target.dto.TargetUpdateRequest;

public interface TargetService {

    Long createTarget(TargetCreateRequest request);

    TargetDetailResponse getTarget(Long targetId);

    OffsetPageResponse<TargetDetailResponse> getTargetByName(String name, int page, int size);

    TargetDetailResponse updateTarget(Long targetId, TargetUpdateRequest request);

    void deleteTarget(Long targetId);

    OffsetPageResponse<TargetDto> searchTargets(TargetSearchRequest request);

    Long getOrCreateTargetId(String name, Long categoryId);
}
