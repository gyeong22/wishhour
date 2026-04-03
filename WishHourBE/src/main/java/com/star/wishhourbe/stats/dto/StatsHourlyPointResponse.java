package com.star.wishhourbe.stats.dto;

import java.time.Instant;

/**
 * 시간대별 소원 집계 응답 DTO
 *
 * DB의 wish_stats_hourly 테이블에서 조회한 1시간 단위 통계를 클라이언트에 전달할 때 사용합니다.
 *
 * 데이터 흐름:
 * 1. GET /api/stats/projection/hourly?eventId=1&hours=24&recipientType=USER
 * 2. StatsProjectionController.hourly() → StatsProjectionQueryService.getHourlyTrend()
 * 3. DB 조회: 현재 시각 기준 최근 24시간의 시간별 집계 데이터 읽기
 * 4. 시간 변환: 없음. UTC Instant 그대로 응답
 * 5. 응답 생성: bucketHour(시간), wishCount(개수) 쌍 배열로 반환
 * 6. JSON 직렬화: "2026-04-02T06:00:00Z" 형식으로 클라이언트 전달
 *
 * 응답 예시:
 * [
 *   {
 *     "bucketHour": "2026-04-02T06:00:00Z",  // 2026년 4월 2일 06시(UTC) = KST 15시
 *     "wishCount": 145                         // 그 시간에 들어온 USER 소원 145개
 *   },
 *   {
 *     "bucketHour": "2026-04-02T07:00:00Z",
 *     "wishCount": 89
 *   }
 * ]
 *
 * 사용처:
 * - 프론트: 시간대별 차트/그래프 x축 데이터
 * - 필터링: 국가/카테고리/RecipientType 기준 시간대별 추이 비교
 */
public class StatsHourlyPointResponse {

    /**
     * 시간 버킷(1시간 단위)을 나타내는 UTC 기준 시각
     *
     * <p>DB의 {@code bucket_hour} 컬럼값을 그대로 유지합니다.
     * DB의 값을 변환 없이 그대로 응답합니다.
     * 예: DB의 {@code 2026-04-02T06:00:00Z} → 응답 {@code "2026-04-02T06:00:00Z"}
     */
    private Instant bucketHour;

    /**
     * 해당 시간 버킷의 소원 개수
     *
     * <p>이벤트/국가/카테고리/RecipientType 등의 필터에 따라 집계된 값입니다.
     *
     * <p>예:
     * <ul>
     *   <li>전체: 모든 소원 포함</li>
     *   <li>{@code recipientType=USER}: 사용자 일반 소원만</li>
     *   <li>{@code recipientType=TARGET}: 유명인/타겟 소원만</li>
     *   <li>{@code countryId=410}: 대한민국 소원만</li>
     *   <li>{@code categoryId=5}: 특정 카테고리 소원만</li>
     * </ul>
     */
    private long wishCount;

    public StatsHourlyPointResponse(Instant bucketHour, long wishCount) {
        this.bucketHour = bucketHour;
        this.wishCount = wishCount;
    }

    public Instant getBucketHour() {
        return bucketHour;
    }

    /**
     * 해당 시간의 소원 개수 반환
     *
     * @return 소원 개수
     */
    public long getWishCount() {
        return wishCount;
    }
}
