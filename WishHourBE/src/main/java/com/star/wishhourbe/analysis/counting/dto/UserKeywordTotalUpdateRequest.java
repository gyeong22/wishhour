package com.star.wishhourbe.analysis.counting.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserKeywordTotalUpdateRequest {

    @NotNull
    @Min(0)
    private Long totalCount;
}
