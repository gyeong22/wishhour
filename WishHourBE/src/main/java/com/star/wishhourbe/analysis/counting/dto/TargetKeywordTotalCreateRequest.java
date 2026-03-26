package com.star.wishhourbe.analysis.counting.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TargetKeywordTotalCreateRequest {

    @NotNull
    private Long targetId;

    @NotNull
    private Long keywordId;

    @NotNull
    @Min(0)
    private Long totalCount;
}
