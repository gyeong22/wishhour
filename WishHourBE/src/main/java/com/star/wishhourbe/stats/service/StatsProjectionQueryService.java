package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsTargetRepository;
import com.star.wishhourbe.stats.repository.WishStatsTotalRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * DB 기반 통계 조회 서비스
 *
 * <p><b>역할:</b>
 * 사전 계산된 통계 데이터(Projection)를 DB 테이블에서 조회하여 클라이언트에 전달합니다.
 * Redis 기반 실시간 집계(StatsAggregationService)와 달리, 이미 DB에 저장된 처리된 데이터를 읽는 방식입니다.
 *
 * <p><b>데이터 흐름:</b>
 * <ol>
 *   <li>배치 작업(WishHourBatch)이 정기적으로 조회 데이터 생성 → DB 테이블에 저장</li>
 *   <li>클라이언트 요청 (GET /api/stats/projection/*)</li>
 *   <li>StatsProjectionController → 이 서비스의 메서드 호출</li>
 *   <li>DB 테이블 조회 (wish_stats_hourly, wish_stats_total, wish_stats_target 등)</li>
 *   <li>시간 변환: 없음. UTC Instant 그대로 응답</li>
 *   <li>클라이언트 응답 (JSON)</li>
 * </ol>
 *
 * <p><b>제공 기능:</b>
 * <ul>
 *   <li>시간대별 추이 조회 ({@link #getHourlyTrend}) - N시간 단위 시간별 소원 수</li>
 *   <li>국가별 집계 조회 ({@link #getCountryCounts}) - 나라별 누적 소원 수</li>
 *   <li>카테고리별 집계 조회 ({@link #getCategoryCounts}) - 카테고리별 누적 소원 수</li>
 *   <li>타겟 랭킹 조회 ({@link #getTargetCounts}) - 인기 타겟 Top N</li>
 * </ul>
 *
 * <p><b>필터링 옵션:</b>
 * 모든 조회 메서드는 다양한 필터링을 지원합니다:
 * <ul>
 *   <li>eventId: 필수 - 특정 이벤트의 통계</li>
 *   <li>recipientType: 선택 (USER/TARGET) - 사용자 일반 소원 vs 유명인/타겟 소원</li>
 *   <li>countryId: 선택 - 특정 국가의 통계</li>
 *   <li>categoryId: 선택 - 특정 카테고리의 통계</li>
 *   <li>hours/size: 선택 - 반환할 데이터 개수</li>
 * </ul>
 *
 * <p><b>시간대 처리:</b>
 * DB에 UTC Instant로 저장된 값을 변환 없이 그대로 응답합니다.
 * 예: DB의 2026-04-02T06:00:00Z → 응답의 "2026-04-02T06:00:00Z"
 *
 * @see StatsAggregationService Redis 기반 실시간 집계
 * @see StatsQueryService Redis 기반 타임라인 조회
 */
@Service
@RequiredArgsConstructor
public class StatsProjectionQueryService {

    private static final long ALL_COUNTRIES = 0L;
    private static final long ALL_CATEGORIES = 0L;

    private final WishStatsHourlyRepository wishStatsHourlyRepository;
    private final WishStatsTotalRepository wishStatsTotalRepository;
    // 카테고리 선택 시 타겟 순위 조회 read model.
    // categoryId 미선택 호출도 기존 호환을 위해 함께 지원한다.
    private final WishStatsTargetRepository wishStatsTargetRepository;

    public List<StatsHourlyPointResponse> getHourlyTrend(
            Long eventId,
            RecipientType recipientType,
            Long countryId,
            Long categoryId,
            int hours
    ) {
        int normalizedHours = Math.max(1, Math.min(hours, 24 * 30));
        long normalizedCountryId = countryId == null ? ALL_COUNTRIES : countryId;
        long normalizedCategoryId = categoryId == null ? ALL_CATEGORIES : categoryId;

        Instant to = Instant.now().truncatedTo(ChronoUnit.HOURS);
        Instant from = to.minus(normalizedHours - 1L, ChronoUnit.HOURS);

        List<StatsHourlyPointResponse> rows = wishStatsHourlyRepository.findHourlyTrend(
                eventId,
                recipientType == null ? null : recipientType.name(),
                normalizedCountryId,
                normalizedCategoryId,
                from,
                to
        );

        Map<Instant, Long> countByBucket = rows.stream()
                .collect(Collectors.toMap(
                        StatsHourlyPointResponse::getBucketHour,
                        StatsHourlyPointResponse::getWishCount
                ));

        List<StatsHourlyPointResponse> result = new ArrayList<>(normalizedHours);
        for (int i = 0; i < normalizedHours; i++) {
            Instant bucket = from.plus(i, ChronoUnit.HOURS);
            result.add(new StatsHourlyPointResponse(bucket, countByBucket.getOrDefault(bucket, 0L)));
        }
        return result;
    }

    public List<StatsAxisCountResponse> getCountryCounts(
            Long eventId,
            RecipientType recipientType,
            Long categoryId,
            Integer size
    ) {
        long normalizedCategoryId = categoryId == null ? ALL_CATEGORIES : categoryId;
        int normalizedSize = normalizeCountryLimit(categoryId, size);

        return wishStatsTotalRepository.findCountryCounts(
                eventId,
                recipientType == null ? null : recipientType.name(),
                normalizedCategoryId,
                PageRequest.of(0, normalizedSize)
        );
    }

    public List<StatsAxisCountResponse> getCategoryCounts(Long eventId, Long countryId, RecipientType recipientType) {
        return wishStatsHourlyRepository.findCategoryCounts(eventId, countryId, recipientType == null ? null : recipientType.name());
    }

    public List<StatsTargetCountResponse> getTargetCounts(Long eventId, int size) {
        return getTargetCounts(eventId, null, size);
    }

    public List<StatsTargetCountResponse> getTargetCounts(Long eventId, Long categoryId, int size) {
        int normalizedSize = Math.max(1, Math.min(size, 100));
        return categoryId == null
                ? wishStatsTargetRepository.findTopCountsByEventId(eventId, PageRequest.of(0, normalizedSize))
                : wishStatsTargetRepository.findTopCountsByEventIdAndCategoryId(
                        eventId,
                        categoryId,
                        PageRequest.of(0, normalizedSize)
                );
    }

    /**
     * 국가별 집계 조회 시 반환할 데이터 개수를 정규화합니다.
     *
     * <p><b>규칙:</b>
     * <ul>
     *   <li>클라이언트가 size를 명시한 경우: 1~100 범위로 clamp (무효한 값 방지)</li>
     *   <li>클라이언트가 size를 미지정한 경우:
     *     <ul>
     *       <li>categoryId 미선택 (전체 국가 조회): 기본 5개</li>
     *       <li>categoryId 선택 (특정 카테고리 국가 조회): 기본 10개</li>
     *     </ul>
     *   </li>
     * </ul>
     *
     * <p><b>사용 예:</b>
     * <pre>
     * normalizeCountryLimit(null, null)    // → 5  (전체, 미지정)
     * normalizeCountryLimit(7L, null)      // → 10 (카테고리 선택, 미지정)
     * normalizeCountryLimit(null, 1000)    // → 100 (clamp)
     * normalizeCountryLimit(7L, 20)        // → 20  (명시값)
     * </pre>
     *
     * @param categoryId 카테고리 ID (null이면 전체, 값이 있으면 특정 카테고리)
     * @param size 클라이언트 요청 데이터 개수 (null이면 기본값 사용)
     * @return 정규화된 데이터 개수 (1~100 범위)
     */
    private int normalizeCountryLimit(Long categoryId, Integer size) {
        if (size != null) {
            return Math.max(1, Math.min(size, 100));
        }

        return categoryId == null ? 5 : 10;
    }
}
