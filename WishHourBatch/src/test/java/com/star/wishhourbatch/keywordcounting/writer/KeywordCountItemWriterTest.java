package com.star.wishhourbatch.keywordcounting.writer;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import com.star.wishhourbatch.common.repository.KeywordCountJdbcRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.batch.item.Chunk;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * KeywordCountItemWriter 단위 테스트
 *
 * 검증 대상:
 * - recipient_type=USER  → batchUpsertUserKeywordTotal 호출
 * - recipient_type=TARGET → batchUpsertTargetKeywordTotal 호출
 * - USER/TARGET 혼합 chunk → 각각 분리하여 upsert
 * - recipientUserId가 null인 USER row → 필터링 (오염 데이터 방어)
 * - recipientTargetId가 null인 TARGET row → 필터링 (오염 데이터 방어)
 * - 빈 chunk → upsert 호출 없음
 * - 같은 user+keyword라도 eventId가 다르면 둘 다 upsert에 포함 (이벤트별 격리)
 *
 * KeywordCountRow(eventId, recipientType, recipientUserId, recipientTargetId, keywordId, count)
 * - eventId: user_keyword_total / target_keyword_total의 unique constraint에 포함 (event_id, user_id, keyword_id)
 */
@ExtendWith(MockitoExtension.class)
class KeywordCountItemWriterTest {

    @Mock
    private KeywordCountJdbcRepository repository;

    private KeywordCountItemWriter writer;

    @BeforeEach
    void setUp() {
        writer = new KeywordCountItemWriter(repository);
    }

    // USER 타입 row만 있을 때 UserKeywordTotal upsert만 호출되고 Target은 호출되지 않는지 확인
    @Test
    void USER_row만_있으면_UserKeywordTotal_upsert_호출() throws Exception {
        KeywordCountRow userRow = new KeywordCountRow(1L, "USER", 10L, null, 100L, 3);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(userRow));

        writer.write(chunk);

        verify(repository, times(1)).batchUpsertUserKeywordTotal(List.of(userRow));
        verify(repository, never()).batchUpsertTargetKeywordTotal(any());
    }

    // TARGET 타입 row만 있을 때 TargetKeywordTotal upsert만 호출되고 User는 호출되지 않는지 확인
    @Test
    void TARGET_row만_있으면_TargetKeywordTotal_upsert_호출() throws Exception {
        KeywordCountRow targetRow = new KeywordCountRow(1L, "TARGET", null, 20L, 200L, 5);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(targetRow));

        writer.write(chunk);

        verify(repository, times(1)).batchUpsertTargetKeywordTotal(List.of(targetRow));
        verify(repository, never()).batchUpsertUserKeywordTotal(any());
    }

    // 하나의 chunk에 USER/TARGET이 섞여 있을 때 각각 분리해서 upsert하는지 확인
    @Test
    void USER와_TARGET_혼합_chunk는_각각_분리하여_upsert() throws Exception {
        KeywordCountRow userRow   = new KeywordCountRow(1L, "USER",   10L, null, 100L, 3);
        KeywordCountRow targetRow = new KeywordCountRow(1L, "TARGET", null, 20L, 200L, 5);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(userRow, targetRow));

        writer.write(chunk);

        verify(repository, times(1)).batchUpsertUserKeywordTotal(List.of(userRow));
        verify(repository, times(1)).batchUpsertTargetKeywordTotal(List.of(targetRow));
    }

    // recipient_type=USER인데 recipientUserId가 null인 오염 데이터는 upsert 없이 무시되는지 확인
    @Test
    void recipientUserId가_null인_USER_row는_필터링() throws Exception {
        // USER인데 userId가 null인 오염 데이터
        KeywordCountRow badRow = new KeywordCountRow(1L, "USER", null, null, 100L, 2);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(badRow));

        writer.write(chunk);

        verify(repository, never()).batchUpsertUserKeywordTotal(any());
        verify(repository, never()).batchUpsertTargetKeywordTotal(any());
    }

    // recipient_type=TARGET인데 recipientTargetId가 null인 오염 데이터는 upsert 없이 무시되는지 확인
    @Test
    void recipientTargetId가_null인_TARGET_row는_필터링() throws Exception {
        // TARGET인데 targetId가 null인 오염 데이터
        KeywordCountRow badRow = new KeywordCountRow(1L, "TARGET", null, null, 200L, 1);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(badRow));

        writer.write(chunk);

        verify(repository, never()).batchUpsertUserKeywordTotal(any());
        verify(repository, never()).batchUpsertTargetKeywordTotal(any());
    }

    // 정상 row와 오염 row가 섞인 chunk에서 정상 row만 upsert에 전달되는지 확인
    @Test
    void 정상_USER_row와_오염_USER_row_혼합시_정상만_upsert() throws Exception {
        KeywordCountRow goodRow = new KeywordCountRow(1L, "USER", 10L, null, 100L, 3);
        KeywordCountRow badRow  = new KeywordCountRow(1L, "USER", null, null, 101L, 1);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(goodRow, badRow));

        writer.write(chunk);

        ArgumentCaptor<List<KeywordCountRow>> captor = ArgumentCaptor.forClass(List.class);
        verify(repository).batchUpsertUserKeywordTotal(captor.capture());
        assertThat(captor.getValue()).containsExactly(goodRow);
    }

    // 빈 chunk가 들어왔을 때 upsert가 호출되지 않는지 확인 (불필요한 DB 호출 방지)
    @Test
    void 빈_chunk는_upsert_호출_없음() throws Exception {
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of());

        writer.write(chunk);

        verify(repository, never()).batchUpsertUserKeywordTotal(any());
        verify(repository, never()).batchUpsertTargetKeywordTotal(any());
    }

    // 동일한 user+keyword라도 eventId가 다르면 두 row가 모두 upsert에 포함되는지 확인
    // user_keyword_total의 unique constraint는 (user_id, keyword_id, event_id) → eventId가 다르면 별도 row
    @Test
    void 같은_user_keyword라도_eventId가_다르면_둘_다_upsert에_포함() throws Exception {
        // event_id=7과 event_id=8, 동일한 user_id=10, keyword_id=100
        KeywordCountRow eventARow = new KeywordCountRow(7L, "USER", 10L, null, 100L, 3);
        KeywordCountRow eventBRow = new KeywordCountRow(8L, "USER", 10L, null, 100L, 5);
        Chunk<KeywordCountRow> chunk = new Chunk<>(List.of(eventARow, eventBRow));

        writer.write(chunk);

        ArgumentCaptor<List<KeywordCountRow>> captor = ArgumentCaptor.forClass(List.class);
        verify(repository, times(1)).batchUpsertUserKeywordTotal(captor.capture());
        assertThat(captor.getValue()).containsExactly(eventARow, eventBRow);
    }
}
