package com.star.wishhourbe.report.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ReportReasonType {

    SPAM("낚시/놀람/도배"),
    ADVERTISEMENT("상업적 광고 및 판매"),
    POLITICAL("정당/정치인 비하 및 선거운동"),
    ILLEGAL_CONTENT("불법촬영물 등의 유통"),
    SEXUAL("음란물/불건전한 만남 및 대화"),
    ABUSE("욕설/비하"),
    FRAUD("유출/사칭/사기"),
    OTHER ("기타");

    private final String displayName;
}
