package com.star.wishhourbe.target.service;

import com.star.wishhourbe.common.response.CursorPageResponse;
import com.star.wishhourbe.target.dto.TargetDto;
import com.star.wishhourbe.target.dto.TargetSearchRequest;

public interface TargetService {

    CursorPageResponse<TargetDto> searchTargets(TargetSearchRequest request);
}