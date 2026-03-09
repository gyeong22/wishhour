package com.star.wishhourbe.common.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * 오프셋 기반 페이지네이션 공통 응답 DTO
 *
 * ApiResponse로 감싸서 사용합니다.
 * 예: ApiResponse<OffsetPageResponse<ReportDto>>
 *
 * 응답 예시:
 * {
 *   "success": true,
 *   "code": "SUCCESS",
 *   "message": "...",
 *   "data": {
 *     "content": [...],
 *     "page": 0,
 *     "size": 10,
 *     "totalElements": 1,
 *     "totalPages": 1,
 *     "hasNext": false
 *   }
 * }
 */
@Getter
@AllArgsConstructor
public class OffsetPageResponse<T> {

    private List<T> content;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    private boolean hasNext;

    public static <T> OffsetPageResponse<T> from(Page<T> page) {
        return new OffsetPageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.hasNext()
        );
    }
}