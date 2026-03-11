package com.star.wishhourbe.common.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

/**
 * 커서 기반 페이지네이션 공통 응답 DTO
 *
 * ApiResponse로 감싸서 사용합니다.
 * 예: ApiResponse<CursorPageResponse<TargetDto>>
 *
 * 응답 예시:
 * {
 *   "success": true,
 *   "code": "SUCCESS",
 *   "message": "...",
 *   "data": {
 *     "items": [...],
 *     "nextCursor": "발전_18",
 *     "hasNext": true
 *   }
 * }
 */
@Getter
@AllArgsConstructor
public class CursorPageResponse<T> {

    private List<T> items;
    private String nextCursor;
    private boolean hasNext;

    public static <T> CursorPageResponse<T> of(List<T> items, String nextCursor, boolean hasNext) {
        return new CursorPageResponse<>(items, nextCursor, hasNext);
    }
}