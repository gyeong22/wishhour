package com.star.wishhourbatch.keywordcounting.processor;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.stereotype.Component;

/**
 * 현재는 pass-through (변환 없이 그대로 Writer로 전달)
 * 향후 필터링, 변환 로직 필요 시 이곳에 추가
 */
@Component
public class KeywordCountItemProcessor implements ItemProcessor<KeywordCountRow, KeywordCountRow> {

    @Override
    public KeywordCountRow process(KeywordCountRow item) {
        return item;
    }
}
