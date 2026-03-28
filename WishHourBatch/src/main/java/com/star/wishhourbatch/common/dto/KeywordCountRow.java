package com.star.wishhourbatch.common.dto;

/**
 * ItemReader가 DB에서 읽어오는 집계 카운트 단위
 * wish → wish_keyword JOIN 후 GROUP BY로 집계된 결과 한 행
 */
public record KeywordCountRow(
        Long eventId,
        String recipientType,   // "USER" or "TARGET"
        Long recipientUserId,   // recipient_type=USER일 때만 값 있음
        Long recipientTargetId, // recipient_type=TARGET일 때만 값 있음
        Long keywordId,
        long count
) {}
