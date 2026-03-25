package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.dto.StatsOverviewResponse;
import com.star.wishhourbe.stats.dto.TimelinePoint;
import com.star.wishhourbe.stats.entity.WishLiveCounter;
import com.star.wishhourbe.stats.entity.WishLiveCounterId;
import com.star.wishhourbe.stats.entity.WishLiveCounterKey;
import com.star.wishhourbe.stats.repository.WishLiveCounterRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("StatsQueryService")
class StatsQueryServiceTest {

    @Mock
    private StringRedisTemplate redis;

    @Mock
    private ValueOperations<String, String> valueOperations;

    @Mock
    private WishLiveCounterRepository wishLiveCounterRepository;

    @InjectMocks
    private StatsQueryService statsQueryService;

    @Test
    @DisplayName("overview는 wish_live_counter에서 total/user/target을 읽는다")
    void getOverviewReadsLiveCounters() {
        when(wishLiveCounterRepository.findByIdEventId(7L)).thenReturn(List.of(
                WishLiveCounter.builder()
                        .id(new WishLiveCounterId(7L, WishLiveCounterKey.RAW_TOTAL.name()))
                        .counterValue(15L)
                        .build(),
                WishLiveCounter.builder()
                        .id(new WishLiveCounterId(7L, WishLiveCounterKey.RAW_USER_TOTAL.name()))
                        .counterValue(4L)
                        .build(),
                WishLiveCounter.builder()
                        .id(new WishLiveCounterId(7L, WishLiveCounterKey.RAW_TARGET_TOTAL.name()))
                        .counterValue(11L)
                        .build()
        ));

        StatsOverviewResponse response = statsQueryService.getOverview(7L);

        assertThat(response.getEventId()).isEqualTo(7L);
        assertThat(response.getTotal()).isEqualTo(15L);
        assertThat(response.getUserTotal()).isEqualTo(4L);
        assertThat(response.getTargetTotal()).isEqualTo(11L);
    }

    @Test
    @DisplayName("overview는 누락된 counter key를 0으로 보정한다")
    void getOverviewDefaultsMissingCountersToZero() {
        when(wishLiveCounterRepository.findByIdEventId(9L)).thenReturn(List.of(
                WishLiveCounter.builder()
                        .id(new WishLiveCounterId(9L, WishLiveCounterKey.RAW_TOTAL.name()))
                        .counterValue(2L)
                        .build()
        ));

        StatsOverviewResponse response = statsQueryService.getOverview(9L);

        assertThat(response.getTotal()).isEqualTo(2L);
        assertThat(response.getUserTotal()).isZero();
        assertThat(response.getTargetTotal()).isZero();
    }

    @Test
    @DisplayName("timeline은 Redis 응답의 빈 구간을 0으로 채운다")
    void getTimelineFillsMissingRedisValuesWithZero() {
        when(redis.opsForValue()).thenReturn(valueOperations);
        when(valueOperations.multiGet(anyList())).thenReturn(Arrays.asList(null, "3", "5"));

        List<TimelinePoint> response = statsQueryService.getTimeline(7L, 3);

        assertThat(response).hasSize(3);
        assertThat(response).extracting(TimelinePoint::getCount)
                .containsExactly(0L, 3L, 5L);
    }
}
