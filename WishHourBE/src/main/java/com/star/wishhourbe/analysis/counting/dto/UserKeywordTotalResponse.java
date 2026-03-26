package com.star.wishhourbe.analysis.counting.dto;

import com.star.wishhourbe.analysis.counting.entity.UserKeywordTotal;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserKeywordTotalResponse {

    private Long userId;
    private Long keywordId;
    private Long totalCount;

    public static UserKeywordTotalResponse from(UserKeywordTotal row) {
        return new UserKeywordTotalResponse(
                row.getUserId(),
                row.getKeywordId(),
                row.getTotalCount()
        );
    }
}
