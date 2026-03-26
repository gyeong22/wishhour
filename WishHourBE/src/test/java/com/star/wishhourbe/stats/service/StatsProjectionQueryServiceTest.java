package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsAxisCountResponse;
import com.star.wishhourbe.stats.dto.StatsHourlyPointResponse;
import com.star.wishhourbe.stats.dto.StatsTargetCountResponse;
import com.star.wishhourbe.stats.entity.WishTargetStats;
import com.star.wishhourbe.stats.entity.WishTargetStatsId;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsTotalRepository;
import com.star.wishhourbe.stats.repository.WishTargetStatsRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("StatsProjectionQueryService")
class StatsProjectionQueryServiceTest {

    @Mock
    private WishStatsHourlyRepository wishStatsHourlyRepository;

    @Mock
    private WishStatsTotalRepository wishStatsTotalRepository;

    @Mock
    private WishTargetStatsRepository wishTargetStatsRepository;

    @InjectMocks
    private StatsProjectionQueryService statsProjectionQueryService;

    @Test
    @DisplayName("countries는 category 미선택 시 기본 size 5와 categoryId=0을 사용한다")
    void getCountryCountsUsesDefaultFiveForOverall() {
        List<StatsAxisCountResponse> expected = List.of(new StatsAxisCountResponse(410L, 12L));
        when(wishStatsTotalRepository.findCountryCounts(eq(11L), eq("USER"), eq(0L), any(Pageable.class)))
                .thenReturn(expected);

        List<StatsAxisCountResponse> response =
                statsProjectionQueryService.getCountryCounts(11L, RecipientType.USER, null, null);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(wishStatsTotalRepository).findCountryCounts(eq(11L), eq("USER"), eq(0L), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getPageNumber()).isZero();
        assertThat(pageableCaptor.getValue().getPageSize()).isEqualTo(5);
        assertThat(response).isEqualTo(expected);
    }

    @Test
    @DisplayName("countries는 category 선택 시 기본 size 10을 사용한다")
    void getCountryCountsUsesDefaultTenForCategoryFilter() {
        when(wishStatsTotalRepository.findCountryCounts(eq(12L), eq(null), eq(7L), any(Pageable.class)))
                .thenReturn(List.of());

        statsProjectionQueryService.getCountryCounts(12L, null, 7L, null);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(wishStatsTotalRepository).findCountryCounts(eq(12L), eq(null), eq(7L), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getPageSize()).isEqualTo(10);
    }

    @Test
    @DisplayName("countries는 명시 size를 1~100 범위로 clamp 한다")
    void getCountryCountsClampsExplicitSize() {
        when(wishStatsTotalRepository.findCountryCounts(eq(13L), eq("TARGET"), eq(0L), any(Pageable.class)))
                .thenReturn(List.of());

        statsProjectionQueryService.getCountryCounts(13L, RecipientType.TARGET, null, 1000);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(wishStatsTotalRepository).findCountryCounts(eq(13L), eq("TARGET"), eq(0L), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getPageSize()).isEqualTo(100);
    }

    @Test
    @DisplayName("hourly는 비어 있는 버킷을 0으로 채운다")
    void getHourlyTrendFillsMissingBuckets() {
        Instant to = Instant.now().truncatedTo(ChronoUnit.HOURS);
        Instant from = to.minus(2, ChronoUnit.HOURS);
        when(wishStatsHourlyRepository.findHourlyTrend(eq(21L), eq("TARGET"), eq(0L), eq(0L), any(), any()))
                .thenReturn(List.of(
                        new StatsHourlyPointResponse(from, 2L),
                        new StatsHourlyPointResponse(to, 5L)
                ));

        List<StatsHourlyPointResponse> response =
                statsProjectionQueryService.getHourlyTrend(21L, RecipientType.TARGET, null, null, 3);

        assertThat(response).hasSize(3);
        assertThat(response).extracting(StatsHourlyPointResponse::getWishCount)
                .containsExactly(2L, 0L, 5L);
    }

    @Test
    @DisplayName("targets는 size를 clamp 하고 DTO로 변환한다")
    void getTargetCountsClampsSizeAndMapsRows() {
        when(wishTargetStatsRepository.findTopByEventId(eq(30L), any(Pageable.class)))
                .thenReturn(List.of(
                        WishTargetStats.builder()
                                .id(new WishTargetStatsId(30L, 1001L))
                                .wishCount(8L)
                                .build()
                ));

        List<StatsTargetCountResponse> response = statsProjectionQueryService.getTargetCounts(30L, 1000);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(wishTargetStatsRepository).findTopByEventId(eq(30L), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getPageSize()).isEqualTo(100);
        assertThat(response).hasSize(1);
        assertThat(response.get(0).getTargetId()).isEqualTo(1001L);
        assertThat(response.get(0).getWishCount()).isEqualTo(8L);
    }

    @Test
    @DisplayName("targets는 categoryId가 있으면 해당 카테고리 타겟만 조회한다")
    void getTargetCountsUsesCategoryFilterWhenPresent() {
        when(wishTargetStatsRepository.findTopByEventIdAndCategoryId(eq(31L), eq(8L), any(Pageable.class)))
                .thenReturn(List.of(
                        WishTargetStats.builder()
                                .id(new WishTargetStatsId(31L, 9001L))
                                .wishCount(15L)
                                .build()
                ));

        List<StatsTargetCountResponse> response = statsProjectionQueryService.getTargetCounts(31L, 8L, 10);

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(wishTargetStatsRepository).findTopByEventIdAndCategoryId(eq(31L), eq(8L), pageableCaptor.capture());
        assertThat(pageableCaptor.getValue().getPageSize()).isEqualTo(10);
        assertThat(response).hasSize(1);
        assertThat(response.get(0).getTargetId()).isEqualTo(9001L);
        assertThat(response.get(0).getWishCount()).isEqualTo(15L);
    }
}
