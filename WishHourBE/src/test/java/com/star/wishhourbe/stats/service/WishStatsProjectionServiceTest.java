package com.star.wishhourbe.stats.service;

import com.star.wishhourbe.stats.entity.WishStatsSource;
import com.star.wishhourbe.stats.event.WishActivatedRedisStatsEvent;
import com.star.wishhourbe.stats.repository.WishStatsHourlyRepository;
import com.star.wishhourbe.stats.repository.WishStatsSourceRepository;
import com.star.wishhourbe.stats.repository.WishTargetStatsRepository;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.entity.Wish;
import com.star.wishhourbe.wish.entity.WishStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WishStatsProjectionService")
class WishStatsProjectionServiceTest {

    @Mock
    private WishStatsSourceRepository wishStatsSourceRepository;

    @Mock
    private WishStatsHourlyRepository wishStatsHourlyRepository;

    @Mock
    private WishTargetStatsRepository wishTargetStatsRepository;

    @Mock
    private ApplicationEventPublisher applicationEventPublisher;

    @InjectMocks
    private WishStatsProjectionService wishStatsProjectionService;

    @Test
    @DisplayName("USER 소원은 hourly 2축만 upsert 하고 target 집계는 건너뛴다")
    void userWishUsesHourlyUpsertOnly() {
        Wish wish = createWish(
                101L,
                403L,
                410L,
                RecipientType.USER,
                null,
                352L,
                Instant.parse("2026-03-25T04:38:01Z")
        );
        when(wishStatsSourceRepository.existsById(101L)).thenReturn(false);

        wishStatsProjectionService.recordWishActivated(wish, 2L);

        verify(wishStatsSourceRepository).save(any(WishStatsSource.class));
        verify(wishStatsHourlyRepository).upsertIncrement(
                403L, "USER", Instant.parse("2026-03-25T04:00:00Z"), 0L, 0L, 1L
        );
        verify(wishStatsHourlyRepository).upsertIncrement(
                403L, "USER", Instant.parse("2026-03-25T04:00:00Z"), 410L, 0L, 1L
        );
        verify(wishTargetStatsRepository, never()).upsertIncrement(any(), any(), anyLong());
        verify(applicationEventPublisher).publishEvent(any(WishActivatedRedisStatsEvent.class));
    }

    @Test
    @DisplayName("TARGET 소원은 hourly 3축과 target 집계를 모두 upsert 한다")
    void targetWishUsesHourlyAndTargetUpsert() {
        Wish wish = createWish(
                202L,
                501L,
                82L,
                RecipientType.TARGET,
                9001L,
                null,
                Instant.parse("2026-03-25T07:12:33Z")
        );
        when(wishStatsSourceRepository.existsById(202L)).thenReturn(false);

        wishStatsProjectionService.recordWishActivated(wish, 7L);

        verify(wishStatsSourceRepository).save(any(WishStatsSource.class));
        verify(wishStatsHourlyRepository).upsertIncrement(
                501L, "TARGET", Instant.parse("2026-03-25T07:00:00Z"), 0L, 0L, 1L
        );
        verify(wishStatsHourlyRepository).upsertIncrement(
                501L, "TARGET", Instant.parse("2026-03-25T07:00:00Z"), 82L, 0L, 1L
        );
        verify(wishStatsHourlyRepository).upsertIncrement(
                501L, "TARGET", Instant.parse("2026-03-25T07:00:00Z"), 82L, 7L, 1L
        );
        verify(wishTargetStatsRepository).upsertIncrement(501L, 9001L, 1L);
        verify(applicationEventPublisher).publishEvent(any(WishActivatedRedisStatsEvent.class));
    }

    private Wish createWish(
            Long wishId,
            Long eventId,
            Long countryId,
            RecipientType recipientType,
            Long recipientTargetId,
            Long recipientUserId,
            Instant createdAt
    ) {
        Wish wish = Wish.builder()
                .writerUserId(1L)
                .countryId(countryId)
                .nickname("tester")
                .content("wish")
                .status(WishStatus.ACTIVE)
                .recipientTargetId(recipientTargetId)
                .recipientUserId(recipientUserId)
                .recipientType(recipientType)
                .eventId(eventId)
                .build();
        ReflectionTestUtils.setField(wish, "id", wishId);
        ReflectionTestUtils.setField(wish, "createdAt", createdAt);
        return wish;
    }
}
