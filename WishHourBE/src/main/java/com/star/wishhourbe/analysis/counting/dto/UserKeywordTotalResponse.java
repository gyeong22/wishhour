package com.star.wishhourbe.analysis.counting.dto;

import com.star.wishhourbe.analysis.counting.entity.UserKeywordTotal;
import lombok.Getter;

@Getter
public class UserKeywordTotalResponse {

    private final Long userId;
    private final Long keywordId;
    private final String keyword;
    private final Long totalCount;

    public UserKeywordTotalResponse(Long userId, Long keywordId, String keyword, Long totalCount) {
        this.userId = userId;
        this.keywordId = keywordId;
        this.keyword = keyword;
        this.totalCount = totalCount;
    }

    /** keyword 이름 없이 생성 (단건 조회/수정 등 내부 용도) */
    public static UserKeywordTotalResponse from(UserKeywordTotal row) {
        return new UserKeywordTotalResponse(row.getUserId(), row.getKeywordId(), null, row.getTotalCount());
    }

    /** keyword 이름 포함해서 생성 (목록 조회용) */
    public static UserKeywordTotalResponse from(UserKeywordTotal row, String keyword) {
        return new UserKeywordTotalResponse(row.getUserId(), row.getKeywordId(), keyword, row.getTotalCount());
    }
}
