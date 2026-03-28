package com.star.wishhourbatch.keywordcounting.reader;

import com.star.wishhourbatch.common.dto.KeywordCountRow;
import com.star.wishhourbatch.common.repository.KeywordCountJdbcRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.item.ItemReader;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Iterator;
import java.util.List;

/**
 * wish_keyword 집계 카운트를 읽어오는 ItemReader
 * - from~cutoff 범위의 소원에서 (recipient, keyword) 집계 결과를 한 번에 로드
 * - 전체 결과를 메모리에 올려 순차적으로 반환 (배치 규모에 따라 커서 방식으로 전환 가능)
 */
@Slf4j
public class KeywordCountItemReader implements ItemReader<KeywordCountRow> {

    private static final DateTimeFormatter KST_FMT =
            DateTimeFormatter.ofPattern("MM-dd HH:mm:ss").withZone(ZoneId.of("Asia/Seoul"));

    private static String fmt(Instant instant) {
        return instant + " (" + KST_FMT.format(instant) + " KST)";
    }

    private final KeywordCountJdbcRepository repository;
    private final Instant from;
    private final Instant cutoff;

    private Iterator<KeywordCountRow> iterator;

    public KeywordCountItemReader(KeywordCountJdbcRepository repository, Instant from, Instant cutoff) {
        this.repository = repository;
        this.from = from;
        this.cutoff = cutoff;
    }

    @Override
    public KeywordCountRow read() {
        if (iterator == null) {
            List<KeywordCountRow> rows = repository.findCountsInRange(from, cutoff);
            log.info("카운팅 대상 조회 완료: {}건 (from={} ~ {})", rows.size(), fmt(from), fmt(cutoff));
            iterator = rows.iterator();
        }
        return iterator.hasNext() ? iterator.next() : null;
    }
}
