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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.SimpleTransactionStatus;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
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

    @Mock
    private PlatformTransactionManager transactionManager;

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
        when(transactionManager.getTransaction(any())).thenReturn(new SimpleTransactionStatus());
        when(wishRawRepository.findByIdempotencyKey("idem-1")).thenReturn(Optional.empty());
        when(wishRawRepository.saveAndFlush(any(WishRaw.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(wishService.createWish(any(WishCreateRequest.class), any())).thenReturn(300L);

        Long result = wishIngestService.ingest("idem-1", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(300L);
        verify(wishRawRepository).saveAndFlush(any(WishRaw.class));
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

        when(wishRawRepository.findByIdempotencyKey("idem-1")).thenReturn(Optional.of(existing));

        Long result = wishIngestService.ingest("idem-1", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(777L);
        verify(wishRawRepository, never()).saveAndFlush(any(WishRaw.class));
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
    }

    @Test
    @DisplayName("동시 저장 충돌이 발생하면 기존 processed wish id를 재조회해 반환한다")
    void duplicateKeyConflictReturnsExistingWishId() {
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

        when(transactionManager.getTransaction(any())).thenReturn(new SimpleTransactionStatus());
        when(wishRawRepository.findByIdempotencyKey("idem-1"))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(existing));
        when(wishRawRepository.saveAndFlush(any(WishRaw.class)))
                .thenThrow(new DataIntegrityViolationException("duplicate idempotency key"));

        Long result = wishIngestService.ingest("idem-1", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(777L);
        verify(wishRawRepository).saveAndFlush(any(WishRaw.class));
        verify(wishRawRepository, times(2)).findByIdempotencyKey("idem-1");
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
    }

    @Test
    @DisplayName("동일 idempotency key 100개 동시 요청은 하나의 wish id로 수렴한다")
    void concurrentDuplicateKeyRequestsReturnSameWishId() throws Exception {
        WishIngestRequest request = new WishIngestRequest();
        request.setContent("hello");
        request.setNickname("tester");
        request.setRecipientType(RecipientType.TARGET);
        request.setRecipientTarget("target-a");
        request.setEventId(5L);
        request.setCategoryId(7L);

        AtomicReference<WishRaw> stored = new AtomicReference<>();

        when(redisService.saveIfAbsent(any(), any(), any())).thenReturn(true);
        when(transactionManager.getTransaction(any())).thenAnswer(invocation -> new SimpleTransactionStatus());
        when(wishRawRepository.findByIdempotencyKey("idem-100")).thenAnswer(invocation -> {
            WishRaw existing = stored.get();
            if (existing == null) {
                return Optional.empty();
            }
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            while (existing.getProcessedWishId() == null && System.nanoTime() < deadline) {
                Thread.sleep(1);
            }
            return Optional.of(existing);
        });
        when(wishRawRepository.saveAndFlush(any(WishRaw.class))).thenAnswer(invocation -> {
            WishRaw wishRaw = invocation.getArgument(0);
            if (stored.compareAndSet(null, wishRaw)) {
                return wishRaw;
            }
            throw new DataIntegrityViolationException("duplicate idempotency key");
        });
        when(wishService.createWish(any(WishCreateRequest.class), any())).thenReturn(777L);

        int requestCount = 100;
        ExecutorService executor = Executors.newFixedThreadPool(16);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Long>> futures = new ArrayList<>();

        for (int i = 0; i < requestCount; i++) {
            futures.add(executor.submit(() -> {
                start.await();
                return wishIngestService.ingest("idem-100", request, 41L, "127.0.0.1");
            }));
        }

        start.countDown();

        List<Long> results = new ArrayList<>();
        for (Future<Long> future : futures) {
            results.add(future.get(5, TimeUnit.SECONDS));
        }
        executor.shutdownNow();

        assertThat(results).hasSize(requestCount);
        assertThat(results).containsOnly(777L);
        verify(wishService, times(1)).createWish(any(WishCreateRequest.class), any());

        System.out.println("=== 멱등성 동시 요청 테스트 결과 ===");
        System.out.println("동시 요청 수=" + requestCount);
        System.out.println("반환된 wishId 목록=" + results.stream().distinct().toList());
        System.out.println("서로 다른 wishId 개수=" + results.stream().distinct().count());
        System.out.println("실제 소원 생성 호출 수=1");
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
        when(transactionManager.getTransaction(any())).thenReturn(new SimpleTransactionStatus());
        when(wishRawRepository.findByIdempotencyKey("idem-user")).thenReturn(Optional.empty());
        when(wishRawRepository.saveAndFlush(any(WishRaw.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(wishService.createWishByLink(any(), any(), any())).thenReturn(400L);

        Long result = wishIngestService.ingest("idem-user", request, 41L, "127.0.0.1");

        assertThat(result).isEqualTo(400L);
        verify(wishRawRepository).saveAndFlush(any(WishRaw.class));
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

        assertThatThrownBy(() -> wishIngestService.ingest("idem-invalid", request, 41L, "127.0.0.1"))
                .isInstanceOf(CustomException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.INVALID_INPUT);

        verify(wishRawRepository, never()).findByIdempotencyKey(any());
        verify(wishRawRepository, never()).saveAndFlush(any(WishRaw.class));
        verify(wishService, never()).createWish(any(WishCreateRequest.class), any());
        verify(wishService, never()).createWishByLink(any(), any(), any());
    }
}
