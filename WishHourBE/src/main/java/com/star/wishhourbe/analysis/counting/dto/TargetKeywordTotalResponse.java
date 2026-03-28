package com.star.wishhourbe.analysis.counting.dto;

import com.star.wishhourbe.analysis.counting.entity.TargetKeywordTotal;
import lombok.Getter;

@Getter
public class TargetKeywordTotalResponse {

    private Long targetId;
    private Long keywordId;
    private String keyword;
    private Long totalCount;

    public TargetKeywordTotalResponse(Long targetId, Long keywordId, String keyword, Long totalCount) {
        this.targetId = targetId;
        this.keywordId = keywordId;
        this.keyword = keyword;
        this.totalCount = totalCount;
    }

    /** keyword 이름 없이 생성 (단건 조회/수정 등 내부 용도) */
    public static TargetKeywordTotalResponse from(TargetKeywordTotal row) {
        return new TargetKeywordTotalResponse(row.getTargetId(), row.getKeywordId(), null, row.getTotalCount());
    }

    /** keyword 이름 포함해서 생성 (목록 조회용) */
    public static TargetKeywordTotalResponse from(TargetKeywordTotal row, String keyword) {
        return new TargetKeywordTotalResponse(row.getTargetId(), row.getKeywordId(), keyword, row.getTotalCount());
    }
}
