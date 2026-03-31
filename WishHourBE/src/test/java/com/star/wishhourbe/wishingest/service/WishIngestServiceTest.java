package com.star.wishhourbe.wishingest.service;

import com.star.wishhourbe.common.exception.CustomException;
import com.star.wishhourbe.common.exception.ErrorCode;
import com.star.wishhourbe.redis.service.RedisService;
import com.star.wishhourbe.wish.dto.WishCreateRequest;
import com.star.wishhourbe.wish.entity.RecipientType;
import com.star.wishhourbe.wish.service.WishService;
import com.star.wishhourbe.wishingest.dto.WishIngestRequest;
import com.star.wishhourbe.wishraw.entity.WishRaw;
import com.star.wishhourbe.wishraw.repository.WishRawRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WishIngestService")
class WishIngestServiceTest {

    @Mock
    private WishRawRepository wishRawRepository;

    @Mock
    private WishService wishService;

    @Mock
    private RedisService redisService;

    @InjectMocks
    private WishIngestService wishIngestService;

    @Test
    @DisplayName("신규 TARGET ingest는 wish_raw 저장 후 wish 생성을 수행한다")
    void ingestTargetCreatesRawAndCounters() {
        WishIngestRequest request = new WishIngestRequest();
        request.setContent("hello");
        request.setNickname("tester");
        request.setRecipientType(RecipientType.TARGET);
        request.setRecipientTarget("target-a");
        request.setEventId(5L);
        request.setCategoryId(7L);

        when(redisService.saveIfAbsent(any(), any(), any())).thenReturn(true);
        when(wishRawRepository.findByIdempotencyKey("idem-1")).thenReturn(Optional.empty());
        when(wishRawRepository.save(any(WishRaw.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(wishService.createWish(any(WishCreateRequest.class), any())).thenReturn(300L);

        Long result = wishIngestService.ingest("idem-1", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(300L);
        verify(wishRawRepository).save(any(WishRaw.class));
        verify(wishService).createWish(any(WishCreateRequest.class), any());
    }

    @Test
    @DisplayName("중복 idempotency key면 기존 processed wish id를 재사용하고 새 write를 하지 않는다")
    void duplicateIngestReturnsExistingWishId() {
        WishIngestRequest request = new WishIngestRequest();
        request.setContent("hello");
        request.setNickname("tester");
        request.setRecipientType(RecipientType.TARGET);
        request.setRecipientTarget("target-a");
        request.setEventId(5L);
        request.setCategoryId(7L);

        WishRaw existing = WishRaw.builder()
                .idempotencyKey("idem-1")
                .nickname("tester")
                .content("hello")
                .recipientType(RecipientType.TARGET)
                .recipientTarget("target-a")
                .eventId(5L)
                .categoryId(7L)
                .build();
        existing.markProcessed(777L);

        when(redisService.saveIfAbsent(any(), any(), any())).thenReturn(true);
        when(wishRawRepository.findByIdempotencyKey("idem-1")).thenReturn(Optional.of(existing));

        Long result = wishIngestService.ingest("idem-1", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(777L);
        verify(wishRawRepository, never()).save(any(WishRaw.class));
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
    }

    @Test
    @DisplayName("신규 USER ingest는 wish_raw 저장 후 createWishByLink 경로를 탄다")
    void ingestUserCreatesRawAndDelegatesToCreateWishByLink() {
        WishIngestRequest request = new WishIngestRequest();
        request.setContent("hello");
        request.setNickname("tester");
        request.setRecipientType(RecipientType.USER);
        request.setShareToken("share-1");
        request.setEventId(5L);

        when(redisService.saveIfAbsent(any(), any(), any())).thenReturn(true);
        when(wishRawRepository.findByIdempotencyKey("idem-user")).thenReturn(Optional.empty());
        when(wishRawRepository.save(any(WishRaw.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(wishService.createWishByLink(any(), any(), any())).thenReturn(400L);

        Long result = wishIngestService.ingest("idem-user", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(400L);
        verify(wishRawRepository).save(any(WishRaw.class));
        verify(wishService).createWishByLink(any(), any(), any());
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
    }

    @Test
    @DisplayName("USER ingest에 shareToken이 없으면 INVALID_INPUT 예외가 난다")
    void userIngestWithoutShareTokenFails() {
        WishIngestRequest request = new WishIngestRequest();
        request.setContent("hello");
        request.setNickname("tester");
        request.setRecipientType(RecipientType.USER);
        request.setEventId(5L);

        when(redisService.saveIfAbsent(any(), any(), any())).thenReturn(true);
        assertThatThrownBy(() -> wishIngestService.ingest("idem-invalid", request, 41L, "127.0.0.1"))
                .isInstanceOf(CustomException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.INVALID_INPUT);

        verify(wishRawRepository, never()).findByIdempotencyKey(any());
        verify(wishRawRepository, never()).save(any(WishRaw.class));
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
        verify(wishService, never()).createWishByLink(any(), any(), any());
    }
}
