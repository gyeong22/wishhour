package com.star.wishhourbe.target.dto;

import com.star.wishhourbe.target.entity.Target;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TargetDto {

    private Long targetId;
    private String name;

    public static TargetDto from(Target target) {
        return new TargetDto(target.getId(), target.getName());
    }
}