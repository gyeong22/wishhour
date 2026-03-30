package com.star.wishhourbe.target.dto;

import com.star.wishhourbe.target.entity.Target;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TargetDetailResponse {

    private Long targetId;
    private String name;

    public static TargetDetailResponse from(Target target) {
        return new TargetDetailResponse(target.getId(), target.getName());
    }
}
