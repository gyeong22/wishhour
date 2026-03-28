package com.star.wishhourbatch.keywordcounting.processor;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * KeywordCountItemProcessor 단위 테스트
 *
 * 검증 대상:
 * - USER / TARGET row 모두 변환 없이 그대로 반환 (pass-through)
 * - eventId 포함 모든 필드가 원본 그대로 유지되는지 확인
 * - 향후 필터링/변환 로직 추가 시 이 테스트들이 기준점 역할을 함
 */
class KeywordCountItemProcessorTest {

    private final KeywordCountItemProcessor processor = new KeywordCountItemProcessor();

    // USER 타입 row가 변환 없이 동일한 객체로 반환되는지 확인
    @Test
    void USER_row를_그대로_반환() throws Exception {
        KeywordCountRow row = new KeywordCountRow(1L, "USER", 10L, null, 100L, 3);

        KeywordCountRow result = processor.process(row);

        assertThat(result).isSameAs(row);
    }

    // TARGET 타입 row가 변환 없이 동일한 객체로 반환되는지 확인
    @Test
    void TARGET_row를_그대로_반환() throws Exception {
        KeywordCountRow row = new KeywordCountRow(1L, "TARGET", null, 20L, 200L, 5);

        KeywordCountRow result = processor.process(row);

        assertThat(result).isSameAs(row);
    }
}
