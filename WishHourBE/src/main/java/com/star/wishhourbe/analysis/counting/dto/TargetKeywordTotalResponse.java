package com.star.wishhourbe.analysis.counting.dto;

import com.star.wishhourbe.analysis.counting.entity.TargetKeywordTotal;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TargetKeywordTotalResponse {

    private Long targetId;
    private Long keywordId;
    private Long totalCount;

    public static TargetKeywordTotalResponse from(TargetKeywordTotal row) {
        return new TargetKeywordTotalResponse(
                row.getTargetId(),
                row.getKeywordId(),
                row.getTotalCount()
        );
    }
}
