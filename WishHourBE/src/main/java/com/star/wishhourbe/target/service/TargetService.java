package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.response.OffsetPageResponse;
import com.star.wishhourbe.target.dto.*;

import java.util.List;

public interface TargetService {

    Long createTarget(TargetCreateRequest request);

    TargetDetailResponse getTarget(Long targetId);

    OffsetPageResponse<TargetDetailResponse> getTargetByName(String name, int page, int size);

    TargetDetailResponse updateTarget(Long targetId, TargetUpdateRequest request);

    void deleteTarget(Long targetId);

    OffsetPageResponse<TargetDto> searchTargets(TargetSearchRequest request);

    Long getOrCreateTargetId(String name, Long categoryId);

    List<TargetSuggestionResponse> suggestTargets(String q, int size);
}
