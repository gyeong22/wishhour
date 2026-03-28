package com.star.wishhourbatch.keywordcounting.reader;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import com.star.wishhourbatch.common.repository.KeywordCountJdbcRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * KeywordCountItemReader 단위 테스트
 *
 * 검증 대상:
 * - 첫 read() 호출 시 DB 조회 후 결과를 순차 반환
 * - 모든 row 소진 후 null 반환 (Spring Batch Step 종료 신호)
 * - DB 조회는 여러 번 read()해도 딱 1회만 실행 (메모리 캐싱)
 * - 결과가 없으면 첫 read()부터 null
 *
 * KeywordCountRow(eventId, recipientType, recipientUserId, recipientTargetId, keywordId, count)
 * - eventId: wish.event_id에서 읽어오며, user_keyword_total / target_keyword_total에 이벤트별 격리 저장됨
 */
@ExtendWith(MockitoExtension.class)
class KeywordCountItemReaderTest {

    @Mock
    private KeywordCountJdbcRepository repository;

    private final Instant from   = Instant.parse("2026-03-27T00:00:00Z");
    private final Instant cutoff = Instant.parse("2026-03-27T01:30:00Z");

    private KeywordCountItemReader reader;

    @BeforeEach
    void setUp() {
        reader = new KeywordCountItemReader(repository, from, cutoff);
    }

    // 첫 read() 시 findCountsInRange()가 실행되고 첫 번째 row가 반환되는지 확인
    @Test
    void 첫_read_호출_시_DB_조회_후_첫_번째_row_반환() {
        KeywordCountRow row1 = new KeywordCountRow(1L, "USER",   10L, null, 100L, 3);
        KeywordCountRow row2 = new KeywordCountRow(1L, "TARGET", null, 20L, 200L, 5);
        when(repository.findCountsInRange(from, cutoff)).thenReturn(List.of(row1, row2));

        KeywordCountRow result = reader.read();

        assertThat(result).isEqualTo(row1);
    }

    // row를 순서대로 반환하고, 마지막 row 이후 null을 반환하는지 확인
    // Spring Batch는 null을 받으면 해당 Step을 종료함
    @Test
    void 순차적으로_모든_row_반환_후_null() {
        KeywordCountRow row1 = new KeywordCountRow(1L, "USER",   10L, null, 100L, 3);
        KeywordCountRow row2 = new KeywordCountRow(1L, "TARGET", null, 20L, 200L, 5);
        when(repository.findCountsInRange(from, cutoff)).thenReturn(List.of(row1, row2));

        assertThat(reader.read()).isEqualTo(row1);
        assertThat(reader.read()).isEqualTo(row2);
        assertThat(reader.read()).isNull();  // Step 종료 신호
    }

    // 전체 결과를 첫 호출 시 메모리에 올리고 이후 read()는 iterator만 사용하는지 확인
    // DB 조회가 chunk마다 반복되면 성능 문제가 생기므로 중요한 검증
    @Test
    void DB_조회는_여러번_read_해도_딱_1회만_실행() {
        when(repository.findCountsInRange(from, cutoff)).thenReturn(List.of(
                new KeywordCountRow(1L, "USER", 10L, null, 100L, 1)
        ));

        reader.read();
        reader.read();
        reader.read();

        verify(repository, times(1)).findCountsInRange(from, cutoff);
    }

    // 카운팅 대상 소원이 없는 경우 첫 read()부터 null을 반환해 Step을 즉시 종료하는지 확인
    @Test
    void 결과가_없으면_첫_read부터_null() {
        when(repository.findCountsInRange(from, cutoff)).thenReturn(List.of());

        assertThat(reader.read()).isNull();
    }
}
